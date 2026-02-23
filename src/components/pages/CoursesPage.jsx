import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/ConfirmDialog";

const CoursesPage = () => {
  const { state, addCourse, deleteCourse } = useStore();

  const [name, setName] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]); // JS FIX
  const [deleteId, setDeleteId] = useState(null); // JS FIX

  const toggleSubject = (id) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleAdd = (e) => {
    e.preventDefault();

    const err = addCourse(name, selectedSubjects);
    if (err) {
      toast.error(err);
    } else {
      toast.success("Course added.");
      setName("");
      setSelectedSubjects([]);
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;

    const err = deleteCourse(deleteId);
    if (err) toast.error(err);
    else toast.success("Course deleted.");

    setDeleteId(null);
  };

  const subjectMap = Object.fromEntries(
    state.subjects.map((s) => [s.id, s.name])
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Courses</h1>
      <p className="text-muted-foreground mb-6">Manage your courses</p>

      {/* Add Course Form */}
      <form onSubmit={handleAdd} className="mb-8 max-w-lg space-y-4">
        <Input
          placeholder="Course name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {state.subjects.length === 0 ? (
          <p className="text-sm text-muted-foreground">Add subjects first.</p>
        ) : (
          <div>
            <p className="text-sm font-medium mb-2">
              Select subjects (min 2){" "}
              <span className="text-muted-foreground font-normal">
                — {selectedSubjects.length} selected
              </span>
            </p>

            <div className="flex flex-wrap gap-3">
              {state.subjects.map((s) => (
                <label
                  key={s.id}
                  className="flex items-center gap-2 text-sm cursor-pointer bg-secondary rounded-md px-3 py-2"
                >
                  <Checkbox
                    checked={selectedSubjects.includes(s.id)}
                    onCheckedChange={() => toggleSubject(s.id)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={!name.trim() || selectedSubjects.length < 2}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Course
        </Button>
      </form>

      {/* Course List */}
      {state.courses.length === 0 ? (
        <p className="text-sm text-muted-foreground">No courses yet.</p>
      ) : (
        <div className="space-y-3">
          {state.courses.map((c) => {
            const batchCount = state.batches.filter(
              (b) => b.courseId === c.id
            ).length;

            return (
              <div key={c.id} className="bg-card rounded-lg border p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{c.name}</h3>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {c.subjectIds.map((sid) => (
                        <span
                          key={sid}
                          className="text-xs bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5"
                        >
                          {subjectMap[sid] || "Unknown"}
                        </span>
                      ))}
                    </div>

                    {batchCount > 0 && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {batchCount} batch{batchCount > 1 ? "es" : ""}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteId(c.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Course"
        description="Are you sure? Associated batches and students will also be removed."
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default CoursesPage;