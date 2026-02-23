import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/ConfirmDialog";

const StudentsPage = () => {
  const { state, addStudent, deleteStudent } = useStore();

  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [deleteId, setDeleteId] = useState(null); // FIXED

  const filteredBatches = state.batches.filter((b) => b.courseId === courseId);

  const handleCourseChange = (val) => {
    setCourseId(val);
    setBatchId("");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const err = addStudent(name, courseId, batchId);

    if (err) {
      toast.error(err);
    } else {
      toast.success("Student added.");
      setName("");
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;

    deleteStudent(deleteId);
    toast.success("Student deleted.");

    setDeleteId(null);
  };

  const courseMap = Object.fromEntries(
    state.courses.map((c) => [c.id, c.name])
  );
  const batchMap = Object.fromEntries(
    state.batches.map((b) => [b.id, b.name])
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Students</h1>
      <p className="text-muted-foreground mb-6">Manage your students</p>

      {/* Add Student Form */}
      <form onSubmit={handleAdd} className="mb-8 max-w-lg space-y-4">
        <Input
          placeholder="Student name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Select value={courseId} onValueChange={handleCourseChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select a course" />
          </SelectTrigger>
          <SelectContent>
            {state.courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={batchId}
          onValueChange={setBatchId}
          disabled={!courseId || filteredBatches.length === 0}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={
                !courseId
                  ? "Select a course first"
                  : filteredBatches.length === 0
                  ? "No batches for this course"
                  : "Select a batch"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {filteredBatches.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name} ({b.startTime} – {b.endTime})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="submit"
          disabled={!name.trim() || !courseId || !batchId}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Student
        </Button>
      </form>

      {/* Student List */}
      {state.students.length === 0 ? (
        <p className="text-sm text-muted-foreground">No students yet.</p>
      ) : (
        <div className="bg-card rounded-lg border divide-y">
          {state.students.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between px-4 py-3"
            >
              <div>
                <span className="font-medium">{s.name}</span>
                <p className="text-xs text-muted-foreground">
                  {courseMap[s.courseId] || "Unknown"} ·{" "}
                  {batchMap[s.batchId] || "Unknown"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeleteId(s.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Student"
        description="Are you sure you want to remove this student?"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default StudentsPage;