import React from 'react';
import Card from '../../components/ui/Card';
import { Button } from '../../components/ui/Controls';

export default function HomeroomTable(props) {
  const rows = Array.isArray(props.items) ? props.items
            : Array.isArray(props.data)  ? props.data
            : [];
  const { onView, onEdit, onDelete } = props;

  return (
    <Card>
      <div className="table-container">
        <table className="table table--compact table--dense">
          <thead>
            <tr>
              <th className="hm-year">ปี</th>
              <th className="hm-stage">ระดับ</th>
              <th className="hm-grade">ชั้น</th>
              <th className="hm-room">ห้อง</th>
              <th className="hm-pos">ตำแหน่ง</th>
              <th className="hm-teacher">ครูประจำชั้น</th>
              <th className="hm-status">สถานะ</th>
              <th className="col-actions">การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 16 }}>
                  — ไม่มีข้อมูล —
                </td>
              </tr>
            ) : rows.map((it) => (
              <tr key={it.id ?? `${it.academic_year}-${it.grade}-${it.room}-${it.position}`}>
                <td className="cell">{it.academic_year ?? '-'}</td>
                <td className="cell">{it.education_stage === 'primary' ? 'ประถม' : it.education_stage === 'secondary' ? 'มัธยม' : it.education_stage ?? '-'}</td>
                <td className="cell">{it.grade ?? '-'}</td>
                <td className="cell">{it.room ?? '-'}</td>
                <td className="cell">{it.position === 'head_teacher' ? 'ครูประจำชั้น' : it.position === 'assistant_teacher' ? 'ครูผู้ช่วย' : it.position ?? '-'}</td>
                <td className="cell" title={it.teacher_name}>{it.teacher_name ?? '-'}</td>
                <td className="cell">{it.status === 'active' ? 'เปิดใช้งาน' : it.status === 'inactive' ? 'ปิดใช้งาน' : it.status ?? '-'}</td>
                <td className="col-actions">
                  <div className="actions">
                    {onView && <Button size="sm" variant="secondary" onClick={() => onView(it)}>ดู</Button>}
                    <Button size="sm" onClick={() => onEdit?.(it)}>แก้</Button>
                    <Button size="sm" variant="danger" onClick={() => onDelete?.(it.id)}>ลบ</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}