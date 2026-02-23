import { useStore } from "@/store/StoreContext";
import { BookOpen, GraduationCap, Layers, Users } from "lucide-react";

const Dashboard = () => {
  const { state } = useStore();

  const stats = [
    { label: "Total Subjects", value: state.subjects.length, icon: BookOpen, color: "text-primary" },
    { label: "Total Courses", value: state.courses.length, icon: Layers, color: "text-success" },
    { label: "Total Batches", value: state.batches.length, icon: GraduationCap, color: "text-warning" },
    { label: "Total Students", value: state.students.length, icon: Users, color: "text-destructive" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
      <p className="text-muted-foreground mb-8">Overview of your training management system</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">{s.label}</span>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
            <p className="text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {state.subjects.length === 0 && (
        <div className="mt-12 text-center text-muted-foreground">
          <p className="text-lg font-medium mb-2">Get started</p>
          <p className="text-sm">Add subjects first, then create courses, batches, and enroll students.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;