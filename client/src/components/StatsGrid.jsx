import { Award, CalendarCheck, UserCheck, Users } from 'lucide-react';

export function StatsGrid({ stats }) {
  const topDepartment = stats.departments?.[0];

  const cards = [
    {
      label: 'Total Students',
      value: stats.totalStudents ?? 0,
      meta: topDepartment
        ? `Top dept: ${topDepartment.department} (${topDepartment.count})`
        : 'No enrolled records yet',
      icon: Users,
    },
    {
      label: 'Active Enrolled',
      value: stats.activeStudents ?? 0,
      meta: `${stats.graduatedStudents ?? 0} graduated · ${stats.probationStudents ?? 0} probation`,
      icon: UserCheck,
    },
    {
      label: 'Average GPA',
      value: Number(stats.averageGpa ?? 0).toFixed(2),
      meta: 'Scale 0.00 – 4.00',
      icon: Award,
    },
    {
      label: 'Avg Attendance',
      value: `${Number(stats.averageAttendance ?? 0).toFixed(1)}%`,
      meta: 'Across all recorded terms',
      icon: CalendarCheck,
    },
  ];

  return (
    <section aria-label="Academic Overview" className="stats-grid">
      {cards.map(({ label, value, meta, icon: Icon }) => (
        <article className="stat-card" key={label}>
          <div className="stat-card__top">
            <span>{label}</span>
            <span className="stat-card__icon" aria-hidden="true">
              <Icon size={17} />
            </span>
          </div>
          <div className="stat-card__value">{value}</div>
          <div className="stat-card__meta">{meta}</div>
        </article>
      ))}
    </section>
  );
}
