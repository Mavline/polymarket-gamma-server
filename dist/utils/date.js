export function dayBoundsUTC(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
        throw new Error(`Invalid date passed to dayBoundsUTC: ${dateStr}`);
    }
    const min = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const max = new Date(min.getTime() + 86_399_000); // 23:59:59
    return {
        min: min.toISOString().split('T'),
        max: max.toISOString().split('T'),
    };
}
//# sourceMappingURL=date.js.map