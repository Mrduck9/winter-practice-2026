import { DEFAULT_DATE, buildReport, formatDateLabel, formatTime } from './sun.js'
import './style.css'

const app = document.querySelector('#app')

let dateValue = DEFAULT_DATE

function minutesText(value) {
  return value === null ? '—' : `${value} мин`
}

function diffText(diff) {
  if (diff === null) return 'Недостаточно данных'
  if (diff === 0) return 'Одинаковое время'
  return diff > 0
    ? `В Петербурге позже на ${diff} мин`
    : `В Москве позже на ${Math.abs(diff)} мин`
}

function diffValue(diff) {
  if (diff === null) return '—'
  return `${diff > 0 ? '+' : ''}${diff} мин`
}

function hasTime(date) {
  return date instanceof Date && !Number.isNaN(date.getTime())
}

function cityCard(city) {
  const duskOk = city.duskAfterSunset
  const navalOk = hasTime(city.nauticalDusk)

  return `
    <article class="city ${city.id}">
      <div class="city-head">
        <div>
          <p class="eyebrow">${city.coords}</p>
          <h2>${city.name}</h2>
        </div>
        <span class="city-code">${city.short}</span>
      </div>

      <dl class="times">
        <div class="time-row">
          <dt>Закат <span>sunset</span></dt>
          <dd>${formatTime(city.sunset)}</dd>
        </div>
        <div class="time-row">
          <dt>Конец гражданских сумерек <span>dusk</span></dt>
          <dd>${formatTime(city.dusk)}</dd>
        </div>
        <div class="time-row extra ${navalOk ? '' : 'missing'}">
          <dt>Конец навигационных сумерек <span>nauticalDusk</span></dt>
          <dd>${formatTime(city.nauticalDusk)}</dd>
        </div>
      </dl>

      <p class="duration">Между закатом и концом сумерек: <strong>${minutesText(city.twilightMinutes)}</strong></p>
      <p class="city-check ${duskOk ? 'ok' : 'bad'}">${duskOk ? '✓' : '✗'} ${duskOk ? 'dusk наступает после sunset' : 'dusk не наступает или раньше sunset'}</p>
    </article>
  `
}

function summaryMarkup(report) {
  return `
    <article class="diff-card">
      <p class="eyebrow">Разница городов</p>
      <div class="diff">
        <span>Закат</span>
        <strong>${diffValue(report.sunsetDiff)}</strong>
        <small>${diffText(report.sunsetDiff)}</small>
      </div>
      <div class="diff">
        <span>Конец сумерек</span>
        <strong>${diffValue(report.duskDiff)}</strong>
        <small>${diffText(report.duskDiff)}</small>
      </div>
    </article>

    <article class="verify-card ${report.checkOk ? 'ok' : 'bad'}">
      <p class="eyebrow">Проверка</p>
      <p class="verify-line">${report.checkOk ? '✓' : '✗'} ${report.checkOk ? 'В обоих городах сумерки заканчиваются после заката' : 'Условие не выполнено'}</p>
      <p class="muted">SunCalc.getTimes(date, lat, lon) возвращает два объекта Date — <code>sunset</code> и <code>dusk</code>. Разницу считаем как <code>(dusk − sunset) / 60000</code>. Если события нет, SunCalc отдаёт Invalid Date — подписываем его как «не наступает».</p>
    </article>
  `
}

app.innerHTML = `
  <div class="page">
    <header class="top">
      <span class="brand"><i></i> Лавка технологий · День 08</span>
      <span class="tag">SunCalc · JavaScript + npm</span>
    </header>

    <main>
      <section class="hero">
        <p class="eyebrow" id="date-line"></p>
        <h1>Когда зажгутся <span>фонари</span></h1>
        <p class="lead">Сравниваем закат и конец гражданских сумерек в двух городах. Время — местное для каждого города (МСК, UTC+3).</p>

        <div class="controls">
          <label for="date">Дата наблюдения</label>
          <input id="date" type="date" value="${DEFAULT_DATE}" min="2000-01-01" max="2100-12-31" />
          <span class="controls-hint">результат пересчитывается сразу</span>
        </div>
      </section>

      <section class="cards" id="cards" aria-label="Время заката и конца сумерек"></section>
      <section class="summary" id="summary"></section>
    </main>

    <footer>
      <span>Данные: <a href="https://github.com/mourner/suncalc" target="_blank" rel="noopener">SunCalc ↗</a></span>
      <span>Учебный проект · методичка в README.md</span>
    </footer>
  </div>
`

const dateInput = document.querySelector('#date')
const dateLine = document.querySelector('#date-line')
const cardsEl = document.querySelector('#cards')
const summaryEl = document.querySelector('#summary')

function render() {
  const report = buildReport(dateValue)
  dateLine.textContent = `${formatDateLabel(dateValue)} · Санкт-Петербург и Москва`

  if (!report) {
    cardsEl.innerHTML = '<p class="empty">Выберите дату в календаре, чтобы увидеть расчёт.</p>'
    summaryEl.innerHTML = ''
    return
  }

  cardsEl.innerHTML = report.rows.map(cityCard).join('')
  summaryEl.innerHTML = summaryMarkup(report)
}

dateInput.addEventListener('input', event => {
  dateValue = event.target.value
  render()
})

render()
