import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback
} from "react";

const STORAGE_KEY = "training-management-data";

// Generate unique IDs
function generateId() {
  return crypto.randomUUID();
}

// Load state from localStorage
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { subjects: [], courses: [], batches: [], students: [] };
}

// Save state
function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Reducer (pure JavaScript)
function reducer(state, action) {
  switch (action.type) {
    case "ADD_SUBJECT":
      return {
        ...state,
        subjects: [
          ...state.subjects,
          { id: generateId(), name: action.name, createdAt: Date.now() }
        ]
      };

    case "DELETE_SUBJECT":
      return {
        ...state,
        subjects: state.subjects.filter((s) => s.id !== action.id)
      };

    case "ADD_COURSE":
      return {
        ...state,
        courses: [
          ...state.courses,
          {
            id: generateId(),
            name: action.name,
            subjectIds: action.subjectIds,
            createdAt: Date.now()
          }
        ]
      };

    case "DELETE_COURSE": {
      const courseBatches = state.batches.filter(
        (b) => b.courseId === action.id
      );
      const batchIds = new Set(courseBatches.map((b) => b.id));

      return {
        ...state,
        courses: state.courses.filter((c) => c.id !== action.id),
        batches: state.batches.filter((b) => b.courseId !== action.id),
        students: state.students.filter(
          (s) => !batchIds.has(s.batchId) && s.courseId !== action.id
        )
      };
    }

    case "ADD_BATCH":
      return {
        ...state,
        batches: [
          ...state.batches,
          {
            id: generateId(),
            name: action.name,
            courseId: action.courseId,
            startTime: action.startTime,
            endTime: action.endTime,
            createdAt: Date.now()
          }
        ]
      };

    case "DELETE_BATCH":
      return {
        ...state,
        batches: state.batches.filter((b) => b.id !== action.id),
        students: state.students.filter((s) => s.batchId !== action.id)
      };

    case "ADD_STUDENT":
      return {
        ...state,
        students: [
          ...state.students,
          {
            id: generateId(),
            name: action.name,
            courseId: action.courseId,
            batchId: action.batchId,
            createdAt: Date.now()
          }
        ]
      };

    case "DELETE_STUDENT":
      return {
        ...state,
        students: state.students.filter((s) => s.id !== action.id)
      };

    default:
      return state;
  }
}

// Create context (JS version)
const StoreContext = createContext(null);

// Provider
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // ------------------- ACTIONS -------------------

  const addSubject = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) return "Subject name is required.";

      if (
        state.subjects.some(
          (s) => s.name.toLowerCase() === trimmed.toLowerCase()
        )
      ) {
        return "A subject with this name already exists.";
      }

      dispatch({ type: "ADD_SUBJECT", name: trimmed });
      return null;
    },
    [state.subjects]
  );

  const deleteSubject = useCallback(
    (id) => {
      if (state.courses.some((c) => c.subjectIds.includes(id))) {
        return "Cannot delete: this subject is used by one or more courses.";
      }
      dispatch({ type: "DELETE_SUBJECT", id });
      return null;
    },
    [state.courses]
  );

  const addCourse = useCallback(
    (name, subjectIds) => {
      const trimmed = name.trim();
      if (!trimmed) return "Course name is required.";
      if (subjectIds.length < 2) return "At least 2 subjects are required.";

      if (
        state.courses.some(
          (c) => c.name.toLowerCase() === trimmed.toLowerCase()
        )
      ) {
        return "A course with this name already exists.";
      }

      dispatch({ type: "ADD_COURSE", name: trimmed, subjectIds });
      return null;
    },
    [state.courses]
  );

  const deleteCourse = useCallback(
    (id) => {
      const hasBatches = state.batches.some((b) => b.courseId === id);
      if (hasBatches) {
        return "Cannot delete: this course has associated batches.";
      }
      dispatch({ type: "DELETE_COURSE", id });
      return null;
    },
    [state.batches]
  );

  const addBatch = useCallback(
    (name, courseId, startTime, endTime) => {
      const trimmed = name.trim();
      if (!trimmed) return "Batch name is required.";
      if (!courseId) return "Please select a course.";
      if (!startTime || !endTime) return "Start and end times are required.";
      if (startTime >= endTime)
        return "Start time must be before end time.";

      if (!state.courses.some((c) => c.id === courseId))
        return "Selected course does not exist.";

      if (
        state.batches.some(
          (b) =>
            b.courseId === courseId &&
            b.name.toLowerCase() === trimmed.toLowerCase()
        )
      ) {
        return "A batch with this name already exists for this course.";
      }

      dispatch({
        type: "ADD_BATCH",
        name: trimmed,
        courseId,
        startTime,
        endTime
      });
      return null;
    },
    [state.courses, state.batches]
  );

  const deleteBatch = useCallback(
    (id) => {
      if (state.students.some((s) => s.batchId === id))
        return "Cannot delete: students are assigned to this batch.";

      dispatch({ type: "DELETE_BATCH", id });
      return null;
    },
    [state.students]
  );

  const addStudent = useCallback(
    (name, courseId, batchId) => {
      const trimmed = name.trim();
      if (!trimmed) return "Student name is required.";
      if (!courseId) return "Please select a course.";
      if (!batchId) return "Please select a batch.";

      if (!state.courses.some((c) => c.id === courseId))
        return "Selected course does not exist.";

      if (
        !state.batches.some(
          (b) => b.id === batchId && b.courseId === courseId
        )
      ) {
        return "Selected batch does not belong to the chosen course.";
      }

      dispatch({
        type: "ADD_STUDENT",
        name: trimmed,
        courseId,
        batchId
      });
      return null;
    },
    [state.courses, state.batches]
  );

  const deleteStudent = useCallback((id) => {
    dispatch({ type: "DELETE_STUDENT", id });
    return null;
  }, []);

  // Return provider
  return (
    <StoreContext.Provider
      value={{
        state,
        addSubject,
        deleteSubject,
        addCourse,
        deleteCourse,
        addBatch,
        deleteBatch,
        addStudent,
        deleteStudent
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// Hook
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}