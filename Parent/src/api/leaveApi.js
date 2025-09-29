const LS_LEAVE = "mock_leave";
function readLeave() {
  try {
    const raw = localStorage.getItem(LS_LEAVE);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function writeLeave(list) {
  localStorage.setItem(LS_LEAVE, JSON.stringify(list));
}
function delay(ms=200){ return new Promise(r=>setTimeout(r,ms)); }

export const leaveApi = {
  async create(data) {
    await delay();
    const list = readLeave();
    const id = `L${Date.now()}`;
    list.push({
      id,
      childId: data.childId,
      leaveType: data.leaveType || "ลากิจ",
      dateFrom: data.dateFrom,
      dateTo: data.dateTo,
      halfDay: !!data.halfDay,
      timeFrom: data.timeFrom || null,
      timeTo: data.timeTo || null,
      note: data.note || "",
      status: "รออนุมัติ",
      createdAt: new Date().toISOString(),
    });
    writeLeave(list);
    return { id };
  },
  async history(childId) {
    await delay();
    let list = readLeave();
    if (childId) list = list.filter(x => x.childId === childId);
    list.sort((a,b) => (a.createdAt < b.createdAt ? 1 : -1));
    return list;
  },
};