import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AddCategoryDialog from './components/AddCategoryDialog'
import CategoryTab, { CategoryAddButton } from './components/CategoryTab'
import EntryEditor from './components/EntryEditor'
import { createEmptyEntry } from './lib/entries'
import SettingsPanel from './components/SettingsPanel'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_ENTRIES,
  MAX_ENTRIES_PER_DAY,
  MAX_SHARED_MEMBERS,
  MAX_ITEM_CATEGORIES,
  REGION_EVENTS,
  getStrings,
} from './lib/constants'
import {
  buildCalendarCells,
  formatSelectedDay,
  formatYearMonth,
  getNextMonthLabel,
  getWeekdayLabels,
  isWeekend,
  shiftMonth,
  toDateKey,
} from './lib/dateUtils'
import { entryKey, loadState, saveState } from './lib/storage'
import {
  formatCalcNumber,
  sumMonthNumberUpTo,
} from './lib/calcFormat'
import { getCategoryTabColor } from './lib/categoryColors'
import {
  formatDurationHMM,
  sumMonthTimeMinutesUpTo,
} from './lib/timeFormat'
import './App.css'

const today = new Date()
const initialView = { year: today.getFullYear(), month: today.getMonth() }

function resolveInputMode(width, settingsInputMode) {
  if (width >= 1024) return 'pc'
  if (width < 768) return 'mobile'
  return settingsInputMode === 'mobile' ? 'mobile' : 'pc'
}

function App() {
  const [persisted, setPersisted] = useState(() =>
    loadState({
      categories: DEFAULT_CATEGORIES,
      entries: DEFAULT_ENTRIES,
      settings: {
        language: 'ko',
        region: 'KR',
        inputMode: 'pc',
        textSize: 13,
        cellOpacity: 1,
      },
    }),
  )

  const [viewYear, setViewYear] = useState(initialView.year)
  const [viewMonth, setViewMonth] = useState(initialView.month)
  const [selectedDay, setSelectedDay] = useState(toDateKey(today))
  const [selectedCategoryId, setSelectedCategoryId] = useState('default')
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mobileEditorOpen, setMobileEditorOpen] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)

  const swipeStartX = useRef(null)

  const { categories, entries, settings } = persisted
  const strings = getStrings(settings.language)
  const locale = settings.language === 'zh' ? 'zh-CN' : settings.language
  const inputMode = resolveInputMode(viewportWidth, settings.inputMode)
  const isTablet = viewportWidth >= 768 && viewportWidth < 1024

  const selectedCategory = categories.find((category) => category.id === selectedCategoryId) ?? categories[0]
  const isDefaultCategory = selectedCategory?.type === 'default'

  useEffect(() => {
    saveState(persisted)
  }, [persisted])

  useEffect(() => {
    function handleResize() {
      setViewportWidth(window.innerWidth)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--app-text-size', `${settings.textSize}px`)
    document.documentElement.style.setProperty('--cell-opacity', String(settings.cellOpacity))
  }, [settings.textSize, settings.cellOpacity])

  const calendarCells = useMemo(
    () => buildCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth],
  )

  const nextMonthTabIndex = useMemo(() => {
    const firstEmptyIndex = calendarCells.findIndex((date) => date == null)
    if (firstEmptyIndex === -1) return 34
    return Math.min(firstEmptyIndex + 1, 34)
  }, [calendarCells])

  const weekdayLabels = useMemo(() => getWeekdayLabels(locale), [locale])
  const monthLabel = useMemo(
    () => formatYearMonth(viewYear, viewMonth, locale),
    [viewYear, viewMonth, locale],
  )
  const nextMonthLabel = useMemo(
    () => getNextMonthLabel(viewYear, viewMonth, locale),
    [viewYear, viewMonth, locale],
  )

  const regionEvents = REGION_EVENTS[settings.region] ?? REGION_EVENTS.KR

  const getPreviewItems = useCallback(
    (date) => {
      if (!date) return []
      const dateKey = toDateKey(date)

      if (isDefaultCategory) {
        const items = []
        categories
          .filter((category) => category.type !== 'default')
          .forEach((category) => {
            const dayEntries = entries[entryKey(category.id, dateKey)] ?? []
            const entryRecord = dayEntries.find((item) => item.title?.trim())
            const title = entryRecord?.title?.trim()
            if (title) {
              items.push({
                id: `${category.id}-${dateKey}`,
                title,
                completed: Boolean(entryRecord?.completed),
                color: getCategoryTabColor(category, categories),
                kind: 'title',
              })
            }
          })
        return items
      }

      const stored = entries[entryKey(selectedCategoryId, dateKey)]?.[0]
      if (!stored) return []

      const title = stored.title?.trim() ?? ''
      const completed = Boolean(stored.completed)
      const timeMinutes = stored.timeMinutes ?? 0
      const number = Number(stored.number) || 0
      const category = categories.find((item) => item.id === selectedCategoryId)

      if (category?.type === 'time') {
        if (!title && timeMinutes <= 0) return []

        const dayDuration = formatDurationHMM(timeMinutes)
        const monthTotal = sumMonthTimeMinutesUpTo(
          entries,
          selectedCategoryId,
          viewYear,
          viewMonth,
          date.getDate(),
        )
        const monthDuration = formatDurationHMM(monthTotal)
        const items = []

        if (title) {
          items.push({
            id: `${selectedCategoryId}-${dateKey}-title`,
            title,
            kind: 'title',
            completed,
          })
        }

        items.push({
          id: `${selectedCategoryId}-${dateKey}-day`,
          kind: 'time-meta',
          metaLabel: strings.timeTodayLabel,
          metaValue: dayDuration,
        })
        items.push({
          id: `${selectedCategoryId}-${dateKey}-month`,
          kind: 'time-meta',
          metaLabel: strings.timeMonthLabel,
          metaValue: monthDuration,
        })

        return items
      }

      if (category?.type === 'calc') {
        if (!title && number === 0) return []

        const dayNumber = formatCalcNumber(number)
        const monthTotal = sumMonthNumberUpTo(
          entries,
          selectedCategoryId,
          viewYear,
          viewMonth,
          date.getDate(),
        )
        const monthNumber = formatCalcNumber(monthTotal)
        const items = []

        if (title) {
          items.push({
            id: `${selectedCategoryId}-${dateKey}-title`,
            title,
            kind: 'title',
            completed,
          })
        }

        items.push({
          id: `${selectedCategoryId}-${dateKey}-day`,
          kind: 'calc-meta',
          metaLabel: strings.timeTodayLabel,
          metaValue: dayNumber,
        })
        items.push({
          id: `${selectedCategoryId}-${dateKey}-month`,
          kind: 'calc-meta',
          metaLabel: strings.timeMonthLabel,
          metaValue: monthNumber,
        })

        return items
      }

      if (category?.type === 'shared') {
        const memberCount = category.sharedMembers?.length ?? 0
        if (!title && memberCount === 0) return []

        const items = []

        if (title) {
          items.push({
            id: `${selectedCategoryId}-${dateKey}-title`,
            title,
            kind: 'title',
            completed,
          })
        }

        items.push({
          id: `${selectedCategoryId}-${dateKey}-share`,
          kind: 'share-meta',
          title: strings.sharedTotal.replace('{count}', String(memberCount)),
        })

        return items
      }

      if (!title) return []

      return [
        {
          id: `${selectedCategoryId}-${dateKey}`,
          title,
          kind: 'title',
          completed,
        },
      ]
    },
    [categories, entries, isDefaultCategory, selectedCategoryId, strings, viewMonth, viewYear],
  )

  const getDayEntries = useCallback(
    (dateKey) => {
      if (isDefaultCategory) return []
      const key = entryKey(selectedCategoryId, dateKey)
      const stored = entries[key]?.[0]
      return stored ? [stored] : [createEmptyEntry()]
    },
    [entries, isDefaultCategory, selectedCategoryId],
  )

  const updatePersisted = useCallback((patch) => {
    setPersisted((current) => ({ ...current, ...patch }))
  }, [])

  const updateSettings = useCallback((patch) => {
    setPersisted((current) => ({
      ...current,
      settings: { ...current.settings, ...patch },
    }))
  }, [])

  const setDayEntries = useCallback(
    (dateKey, nextEntries) => {
      if (isDefaultCategory) return
      const key = entryKey(selectedCategoryId, dateKey)
      const cleaned = nextEntries
        .slice(0, MAX_ENTRIES_PER_DAY)
        .map((item) => ({
          ...item,
          title: item.title ?? '',
          body: item.body ?? '',
          completed: Boolean(item.completed),
        }))

      setPersisted((current) => ({
        ...current,
        entries: { ...current.entries, [key]: cleaned },
      }))
    },
    [isDefaultCategory, selectedCategoryId],
  )

  const handleSelectDay = useCallback(
    (date) => {
      if (!date) return
      const dateKey = toDateKey(date)
      setSelectedDay(dateKey)

      if (inputMode === 'mobile' && !isDefaultCategory) {
        setMobileEditorOpen(true)
      }
    },
    [inputMode, isDefaultCategory],
  )

  const handleChangeEntry = useCallback(
    (dateKey, entryId, patch) => {
      const currentEntries = getDayEntries(dateKey)
      setDayEntries(
        dateKey,
        currentEntries.map((entry) => (entry.id === entryId ? { ...entry, ...patch } : entry)),
      )
    },
    [getDayEntries, setDayEntries],
  )

  const handleAddSharedMember = useCallback(
    (member) => {
      const category = categories.find((item) => item.id === selectedCategoryId)
      if (!category || category.type !== 'shared') return

      const existing = category.sharedMembers ?? []
      if (existing.length >= MAX_SHARED_MEMBERS) {
        window.alert(strings.sharedMaxMembers)
        return
      }

      updatePersisted({
        categories: categories.map((item) =>
          item.id === selectedCategoryId
            ? {
                ...item,
                inviteToken: item.inviteToken ?? crypto.randomUUID(),
                sharedMembers: [...existing, member],
              }
            : item,
        ),
      })
    },
    [categories, selectedCategoryId, strings.sharedMaxMembers, updatePersisted],
  )

  const handleUpdateSharedMember = useCallback(
    (memberId, patch) => {
      updatePersisted({
        categories: categories.map((item) =>
          item.id === selectedCategoryId
            ? {
                ...item,
                sharedMembers: (item.sharedMembers ?? []).map((member) =>
                  member.id === memberId ? { ...member, ...patch } : member,
                ),
              }
            : item,
        ),
      })
    },
    [categories, selectedCategoryId, updatePersisted],
  )

  const handleRemoveSharedMember = useCallback(
    (memberId) => {
      updatePersisted({
        categories: categories.map((item) =>
          item.id === selectedCategoryId
            ? {
                ...item,
                sharedMembers: (item.sharedMembers ?? []).filter((member) => member.id !== memberId),
              }
            : item,
        ),
      })
    },
    [categories, selectedCategoryId, updatePersisted],
  )

  const handleCreateCategory = useCallback(
    ({ name, type }) => {
      const customCount = categories.filter((category) => category.type !== 'default').length
      if (customCount >= MAX_ITEM_CATEGORIES) {
        window.alert(strings.maxCategories)
        return
      }

      const newCategory = {
        id: `${type}-${crypto.randomUUID()}`,
        name,
        type,
        ...(type === 'shared'
          ? {
              sharedMembers: [],
              inviteToken: crypto.randomUUID(),
            }
          : {}),
      }

      updatePersisted({
        categories: [...categories, newCategory],
      })
      setSelectedCategoryId(newCategory.id)
      setAddCategoryOpen(false)
    },
    [categories, strings.maxCategories, updatePersisted],
  )

  const handleDeleteCategory = useCallback(
    (categoryId) => {
      const nextCategories = categories.filter((category) => category.id !== categoryId)
      const nextEntries = Object.fromEntries(
        Object.entries(entries).filter(([key]) => !key.startsWith(`${categoryId}|`)),
      )

      updatePersisted({ categories: nextCategories, entries: nextEntries })
      if (selectedCategoryId === categoryId) {
        setSelectedCategoryId('default')
      }
    },
    [categories, entries, selectedCategoryId, updatePersisted],
  )

  const goToNextMonth = useCallback(() => {
    const next = shiftMonth(viewYear, viewMonth, 1)
    setViewYear(next.year)
    setViewMonth(next.month)
  }, [viewYear, viewMonth])

  const goToPreviousMonth = useCallback(() => {
    const prev = shiftMonth(viewYear, viewMonth, -1)
    setViewYear(prev.year)
    setViewMonth(prev.month)
  }, [viewYear, viewMonth])

  const handleTouchStart = (event) => {
    swipeStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event) => {
    if (swipeStartX.current == null) return
    const delta = (event.changedTouches[0]?.clientX ?? 0) - swipeStartX.current
    if (Math.abs(delta) > 70) {
      if (delta < 0) goToNextMonth()
      else goToPreviousMonth()
    }
    swipeStartX.current = null
  }

  const itemCategoryCount = categories.filter((category) => category.type !== 'default').length
  const canAddCategory = itemCategoryCount < MAX_ITEM_CATEGORIES
  const categoryTrackRef = useRef(null)

  useEffect(() => {
    if (!categoryTrackRef.current) return
    const activeTab = categoryTrackRef.current.querySelector('.category-tab--active')
    activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  }, [selectedCategoryId, categories.length])

  const selectedDateLabel = formatSelectedDay(selectedDay, locale)
  const selectedHoliday = regionEvents.holidays[selectedDay]
  const selectedEntries = getDayEntries(selectedDay)

  return (
    <div className="app">
      <header className="app-bar">
        <div className="app-bar__row app-bar__row--top">
          <div className="category-strip" role="tablist" aria-label={strings.openItemCategories}>
            <div className="category-strip__track" ref={categoryTrackRef}>
              {categories.map((category) => (
                <CategoryTab
                  key={category.id}
                  category={category}
                  categories={categories}
                  isActive={category.id === selectedCategoryId}
                  onSelect={(categoryId) => {
                    setSelectedCategoryId(categoryId)
                    if (categoryId === 'default') {
                      setMobileEditorOpen(false)
                    }
                  }}
                />
              ))}
              {canAddCategory && (
                <CategoryAddButton
                  label={strings.addCategory}
                  shortLabel={strings.addCategoryShort}
                  onClick={() => setAddCategoryOpen(true)}
                />
              )}
            </div>
          </div>

          <button
            type="button"
            className="app-bar__settings"
            aria-label={strings.settings}
            onClick={() => setSettingsOpen(true)}
          >
            ⚙
          </button>
        </div>
      </header>

      <section className="journal-sheet">
        <nav className="month-nav" aria-label={strings.monthNavigation}>
          <button
            type="button"
            className="month-nav__arrow month-nav__arrow--prev"
            aria-label={strings.previousMonth}
            onClick={goToPreviousMonth}
          />
          <h1 className="month-nav__label">{monthLabel}</h1>
          <button
            type="button"
            className="month-nav__arrow month-nav__arrow--next"
            aria-label={strings.nextMonth}
            onClick={goToNextMonth}
          />
        </nav>

        <div className="weekday-header" role="row">
        {weekdayLabels.map((label, index) => (
          <div
            key={label}
            className={`weekday-header__cell${index === 0 || index === 6 ? ' weekday-header__cell--weekend' : ''}`}
            role="columnheader"
          >
            {label}
          </div>
        ))}
      </div>

      <main
        className="calendar"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="calendar-grid">
          {calendarCells.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="calendar-cell calendar-cell--empty calendar-cell--next-slot"
                >
                  {index === nextMonthTabIndex && (
                    <button type="button" className="next-month-tab" onClick={goToNextMonth}>
                      {nextMonthLabel}
                    </button>
                  )}
                </div>
              )
            }

            const dateKey = toDateKey(date)
            const isSelected = selectedDay === dateKey
            const isToday = dateKey === toDateKey(today)
            const weekend = isWeekend(date)
            const holidayName = regionEvents.holidays[dateKey]
            const seasonName = regionEvents.seasons[dateKey]
            const previewLineBudget = 10 - 1 - (seasonName ? 1 : 0)
            const previewItems = getPreviewItems(date).slice(0, previewLineBudget)
            const showInlineEditor = inputMode === 'pc' && isSelected && !isDefaultCategory

            return (
              <div
                key={dateKey}
                role="button"
                tabIndex={0}
                className={[
                  'calendar-cell',
                  weekend ? 'calendar-cell--weekend' : 'calendar-cell--weekday',
                  isSelected ? 'calendar-cell--selected' : '',
                  isToday ? 'calendar-cell--today' : '',
                  isDefaultCategory ? 'calendar-cell--readonly' : '',
                  showInlineEditor ? 'calendar-cell--editing' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handleSelectDay(date)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    handleSelectDay(date)
                  }
                }}
              >
                <div className="calendar-cell__content">
                  <div className="calendar-cell__head">
                    <span className="calendar-cell__day">{date.getDate()}</span>
                    {holidayName && <span className="calendar-cell__holiday">{holidayName}</span>}
                  </div>
                  {seasonName && <span className="calendar-cell__season">{seasonName}</span>}
                  {!showInlineEditor && (
                    <div className="calendar-cell__entries">
                      {previewItems.map((item) => (
                        <span
                          key={item.id}
                          className={[
                            'calendar-cell__entry',
                            item.kind === 'title' && item.completed ? 'calendar-cell__entry--completed' : '',
                            item.kind === 'time-meta' ? 'calendar-cell__entry--time-meta' : '',
                            item.kind === 'calc-meta' ? 'calendar-cell__entry--calc-meta' : '',
                            item.kind === 'share-meta' ? 'calendar-cell__entry--share-meta' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          style={item.color ? { color: item.color } : undefined}
                        >
                          {item.kind === 'time-meta' || item.kind === 'calc-meta' ? (
                            <>
                              <span className="calendar-cell__meta-label">{item.metaLabel}</span>
                              <span
                                className={
                                  item.kind === 'calc-meta'
                                    ? 'calendar-cell__calc-value'
                                    : 'calendar-cell__time-value'
                                }
                              >
                                {item.metaValue}
                              </span>
                            </>
                          ) : (
                            item.title
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                  {showInlineEditor && (
                    <div
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      <EntryEditor
                        variant="inline"
                        dateLabel={selectedDateLabel}
                        category={selectedCategory}
                        categoryName={selectedCategory.name}
                        categoryType={selectedCategory.type}
                        entries={selectedEntries}
                        sharedMembers={selectedCategory.sharedMembers ?? []}
                        holidayName={selectedHoliday}
                        readOnly={false}
                        strings={strings}
                        onChangeEntry={(entryId, patch) => handleChangeEntry(selectedDay, entryId, patch)}
                        onAddSharedMember={handleAddSharedMember}
                        onUpdateSharedMember={handleUpdateSharedMember}
                        onRemoveSharedMember={handleRemoveSharedMember}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </main>
      </section>

      {mobileEditorOpen && inputMode === 'mobile' && !isDefaultCategory && (
        <EntryEditor
          variant="mobile"
          dateLabel={selectedDateLabel}
          category={selectedCategory}
          categoryName={selectedCategory.name}
          categoryType={selectedCategory.type}
          entries={selectedEntries}
          sharedMembers={selectedCategory.sharedMembers ?? []}
          holidayName={selectedHoliday}
          readOnly={false}
          strings={strings}
          onChangeEntry={(entryId, patch) => handleChangeEntry(selectedDay, entryId, patch)}
          onAddSharedMember={handleAddSharedMember}
          onUpdateSharedMember={handleUpdateSharedMember}
          onRemoveSharedMember={handleRemoveSharedMember}
          onClose={() => setMobileEditorOpen(false)}
        />
      )}

      <AddCategoryDialog
        open={addCategoryOpen}
        strings={strings}
        onClose={() => setAddCategoryOpen(false)}
        onCreate={handleCreateCategory}
      />

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        categories={categories}
        strings={strings}
        isTablet={isTablet}
        onClose={() => setSettingsOpen(false)}
        onChangeSettings={updateSettings}
        onDeleteCategory={handleDeleteCategory}
        onExport={() => {
          const blob = new Blob([JSON.stringify(persisted, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = 'across-journal-export.json'
          anchor.click()
          URL.revokeObjectURL(url)
        }}
        onImport={(imported) => {
          if (!imported?.categories || !imported?.entries) return
          updatePersisted({
            categories: imported.categories,
            entries: imported.entries,
            settings: { ...settings, ...imported.settings },
          })
        }}
      />
    </div>
  )
}

export default App
