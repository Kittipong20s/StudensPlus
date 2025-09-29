// Mock children API: เก็บใน localStorage เพื่อความคงอยู่ข้ามรีเฟรช
const LS_CHILDREN = "mock_children";

function readChildren() {
  try {
    const raw = localStorage.getItem(LS_CHILDREN);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore JSON parse error
  }
  // seed เริ่มต้น
  const seed = [
    { id: "STU001", name: "ด.ช. ตัวอย่าง หนึ่ง", grade: "ป.5/1", statusToday: "เข้าเรียน" },
    { id: "STU002", name: "ด.ช. ตัวอย่าง สอง",   grade: "ป.5/2", statusToday: "เข้าเรียน" },
  ];
  localStorage.setItem(LS_CHILDREN, JSON.stringify(seed));
  return seed;
}

function writeChildren(list) {
  localStorage.setItem(LS_CHILDREN, JSON.stringify(list));
}

function delay(ms = 200) {
  return new Promise((r) => setTimeout(r, ms));
}

export const childrenApi = {
  async list() {
    await delay();
    return readChildren();
  },
  async byId(id) {
    await delay();
    return readChildren().find((c) => c.id === id) || null;
  },
  async connect(data) {
    await delay();
    const list = readChildren();
    if (list.some((c) => c.id === data.id)) throw new Error("รหัสนี้ถูกเชื่อมแล้ว");
    list.push({ id: data.id, name: data.name, grade: data.grade, statusToday: "ไม่ทราบ" });
    writeChildren(list);
    return { ok: true };
  },
  async remove(id) {
    await delay();
    writeChildren(readChildren().filter((c) => c.id !== id));
    return { ok: true };
  },
};