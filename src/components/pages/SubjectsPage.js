import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/ConfirmDialog";

const SubjectsPage = () => {
  const { state, addSubject, deleteSubject } = useStore();

  const [name, setName] = useState("");
  const [deleteId, setDeleteId] = useState(null); // FIXED

  const handleAdd = (e) => {
    e.preventDefault();

    const err = addSubject(name);
    if (err) {
      toast.error(err);
    } else {
      toast.success("Subject added.");
      setName("");
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;

    const err = deleteSubject(deleteId);
    if (err) toast.error(err);
    else toast.success("Subject deleted.");

    setDeleteId(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Subjects</h1>
      <p className="text-muted-foreground mb-6">Manage your subjects</p>

      {/* Add subject */}
      <form onSubmit={handleAdd} className="flex gap-3 mb-8 max-w-md">
        <Input
          placeholder="Subject name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1"
        />

        <Button type="submit" disabled={!name.trim()}>
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </form>

      {/* Subject list */}
      {state.subjects.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No subjects yet. Add one above.
        </p>
      ) : (
        <div className="bg-card rounded-lg border divide-y">
          {state.subjects.map((s) => {
            const courseCount = state.courses.filter((c) =>
              c.subjectIds.includes(s.id)
            ).length;

            return (
              <div
                key={s.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div>
                  <span className="font-medium">{s.name}</span>

                  {courseCount > 0 && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({courseCount} course
                      {courseCount > 1 ? "s" : ""})
                    </span>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteId(s.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Subject"
        description="Are you sure? This cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default SubjectsPage;