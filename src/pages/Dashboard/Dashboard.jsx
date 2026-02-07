export default function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, Aspirant 👋</h1>
        <p className="text-gray-600 mt-1">
          Stay consistent. Small progress every day leads to big success.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Study Streak" value="12 Days 🔥" />
        <Card title="Today’s Study Time" value="3h 20m" />
        <Card title="Mock Tests Attempted" value="18" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Continue Studying */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border">
          <h2 className="font-semibold text-lg mb-4">Continue Studying</h2>

          <div className="space-y-4">
            <StudyItem subject="Polity" progress={70} />
            <StudyItem subject="History" progress={45} />
            <StudyItem subject="Geography" progress={30} />
          </div>
        </div>

        {/* Daily Target */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h2 className="font-semibold text-lg mb-3">Daily Target</h2>

          <p className="text-gray-600 text-sm mb-3">Complete 5 topics today</p>

          <div className="w-full bg-gray-200 h-3 rounded-full">
            <div className="bg-orange-500 h-3 rounded-full w-[60%]" />
          </div>

          <p className="text-sm text-gray-500 mt-2">3 / 5 Completed</p>

          <button className="mt-4 w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition">
            View Plan
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-5 rounded-xl shadow-sm border">
        <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ActionBtn label="Start Mock Test" />
          <ActionBtn label="Daily Quiz" />
          <ActionBtn label="Current Affairs" />
          <ActionBtn label="Study Plan" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Components ---------- */

function Card({ title, value }) {
  return (
    <div className="bg-white p-4 rounded-xl border shadow-sm">
      <p className="text-gray-500 text-sm">{title}</p>
      <h3 className="text-xl font-semibold mt-1">{value}</h3>
    </div>
  );
}

function StudyItem({ subject, progress }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{subject}</span>
        <span>{progress}%</span>
      </div>

      <div className="w-full bg-gray-200 h-2 rounded-full">
        <div
          className="bg-orange-500 h-2 rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function ActionBtn({ label }) {
  return (
    <button className="bg-gray-100 hover:bg-gray-200 p-3 rounded-lg text-sm font-medium transition">
      {label}
    </button>
  );
}
