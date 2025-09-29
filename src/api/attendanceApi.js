import http from './http';

export const attendanceApi = {
  async history({ childId, from, to, page = 1, pageSize = 20 }) {
    try {
      if (!childId) {
        // If no child selected, return empty results
        return { rows: [], total: 0, page, pageSize };
      }

      // Use real API endpoint for child attendance
      const response = await http.get(`/parent/children/${childId}/attendance`);

      if (response.success && response.data) {
        let rows = response.data;

        // Apply client-side filtering for date range
        if (from) {
          rows = rows.filter(r => r.date >= from);
        }
        if (to) {
          rows = rows.filter(r => r.date <= to);
        }

        // Sort by date descending (newest first)
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));

        // Apply pagination
        const start = (page - 1) * pageSize;
        const slice = rows.slice(start, start + pageSize);

        return {
          rows: slice.map(row => {
            // Map time to correct column based on status
            let checkIn = null;
            let checkOut = null;

            // If the status indicates the student left school (checkout),
            // put the time in checkOut column
            if (row.status === 'ออก' || row.status === 'out' || row.status === 'OUT') {
              checkOut = row.time;
            } else {
              // For all other statuses (เข้าเรียน, มาสาย, ลา, etc.),
              // put the time in checkIn column
              checkIn = row.time;
            }

            return {
              id: `ATT_${childId}_${row.date}`,
              childId: childId,
              date: row.date,
              status: row.status,
              checkIn: checkIn,
              checkOut: checkOut
            };
          }),
          total: rows.length,
          page,
          pageSize
        };
      }

      return { rows: [], total: 0, page, pageSize };
    } catch (error) {
      console.error('[attendanceApi] Failed to fetch attendance history:', error);
      // Return empty results instead of falling back to localStorage
      return { rows: [], total: 0, page, pageSize };
    }
  }
};