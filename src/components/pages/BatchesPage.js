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

const BatchesPage = () => {
  const { state, addBatch, deleteBatch } = useStore();

  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [deleteId, setDeleteId] = useState(null); // FIXED: removed TypeScript

  const handleAdd = (e) => {
    e.preventDefault();
    const err = addBatch(name, courseId, startTime, endTime);

    if (err) {
      toast.error(err);
    } else {
      toast.success("Batch added.");
      setName("");
      setStartTime("");
      setEndTime("");
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;

    const err = deleteBatch(deleteId);
    if (err) toast.error(err);
    else toast.success("Batch deleted.");

    setDeleteId(null);
  };

  const courseMap = Object.fromEntries(
    state.courses.map((c) => [c.id, c.name])
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Batches</h1>
      <p className="text-muted-foreground mb-6">Manage your batches</p>

      {/* Add Batch Form */}
      <form onSubmit={handleAdd} className="mb-8 max-w-lg space-y-4">
        <Input
          placeholder="Batch name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Select value={courseId} onValueChange={setCourseId}>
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium mb-1 block">Start Time</label>
            <Input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">End Time</label>
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={!name.trim() || !courseId || !startTime || !endTime}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Batch
        </Button>
      </form>

      {/* Batch List */}
      {state.batches.length === 0 ? (
        <p className="text-sm text-muted-foreground">No batches yet.</p>
      ) : (
        <div className="space-y-3">
          {state.batches.map((b) => {
            const studentCount = state.students.filter(
              (s) => s.batchId === b.id
            ).length;

            return (
              <div key={b.id} className="bg-card rounded-lg border p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{b.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Course:{" "}
                      <span className="text-foreground">
                        {courseMap[b.courseId] || "Unknown"}
                      </span>
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Time: {b.startTime} – {b.endTime}
                    </p>

                    {studentCount > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {studentCount} student
                        {studentCount > 1 ? "s" : ""}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteId(b.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Batch"
        description="Are you sure? Students in this batch will also be removed."
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default BatchesPage;