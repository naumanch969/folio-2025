// Best laps of the current UTC day, kept in the visitor's browser since there is no score server

const STORAGE_KEY = 'circuitLaps'
const MAX_LAPS = 10
const DAY_DURATION = 24 * 60 * 60 * 1000

const getToday = () => Math.floor(Date.now() / DAY_DURATION)

const read = () =>
{
    try
    {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
        return stored?.day === getToday() && Array.isArray(stored.laps) ? stored.laps : []
    }
    catch
    {
        return []
    }
}

export const getScores = () => read().map(duration => [ 'YOU', '', duration ])

export const addLap = (duration) =>
{
    const laps = [ ...read(), duration ].sort((a, b) => a - b).slice(0, MAX_LAPS)

    try
    {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: getToday(), laps }))
    }
    catch
    {
        console.warn('Lap could not be saved')
    }
}
