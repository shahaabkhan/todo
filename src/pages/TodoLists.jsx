import React, { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faEdit } from "@fortawesome/free-solid-svg-icons";

const normalizeTodos = (raw) => {
  if (!Array.isArray(raw)) return [];

  return raw.map((t) => {
    // old string todo support
    if (typeof t === "string") {
      return {
        text: t,
        startTime: "",
        endTime: "",
      };
    }
    return {
      text: t.text || "",
      startTime: t.startTime || "",
      endTime: t.endTime || "",
    };
  });
};

const TodoLists = () => {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("todos"));
      return normalizeTodos(saved);
    } catch {
      return [];
    }
  });

  const [text, setText] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [now, setNow] = useState(new Date());
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const startSound = useRef(
    new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg")
  );
  const endSound = useRef(
    new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg")
  );

  /* ⏱ Live clock */
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  /* 💾 Save */
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(data));
  }, [data]);

  /* 🔔 Notification permission */
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  /* 🔓 Unlock audio on click */
  const unlockAudio = () => {
    startSound.current.play().then(() => {
      startSound.current.pause();
      startSound.current.currentTime = 0;
      setAudioUnlocked(true);
    }).catch(() => {});
  };

  /* ⏰ Alarms */
  useEffect(() => {
    if (!audioUnlocked) return;

    const timers = [];

    data.forEach((todo) => {
      if (!todo.startTime || !todo.endTime) return;

      const makeDate = (time) => {
        const [h, m] = time.split(":");
        const d = new Date();
        d.setHours(h, m, 0, 0);
        return d;
      };

      const nowTime = new Date();
      const start = makeDate(todo.startTime);
      const end = makeDate(todo.endTime);

      if (start > nowTime) {
        timers.push(
          setTimeout(() => {
            startSound.current.play();
            if (Notification.permission === "granted") {
              new Notification("▶ Task Started", { body: todo.text });
            }
          }, start - nowTime)
        );
      }

      if (end > nowTime) {
        timers.push(
          setTimeout(() => {
            endSound.current.play();
            if (Notification.permission === "granted") {
              new Notification("⏰ Task Ended", { body: todo.text });
            }
            alert(`⏰ "${todo.text}" ended`);
          }, end - nowTime)
        );
      }
    });

    return () => timers.forEach(clearTimeout);
  }, [data, audioUnlocked]);

  /* ⏳ Countdown */
  const getCountdown = (endTime) => {
    if (!endTime) return "--";

    const [h, m] = endTime.split(":");
    const end = new Date();
    end.setHours(h, m, 0, 0);

    const diff = end - now;
    if (diff <= 0) return "Finished";

    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${min}m ${sec}s`;
  };

  /* ➕ Add / Update */
  const submitData = (e) => {
    e.preventDefault();
    if (!text.trim()) return alert("Task required");

    const todo = { text, startTime, endTime };

    if (editIndex !== null) {
      setData(data.map((t, i) => (i === editIndex ? todo : t)));
      setEditIndex(null);
    } else {
      setData([...data, todo]);
    }

    setText("");
    setStartTime("");
    setEndTime("");
  };

  const editTask = (i) => {
    const t = data[i];
    setText(t.text);
    setStartTime(t.startTime);
    setEndTime(t.endTime);
    setEditIndex(i);
  };

  const deleteTask = (i) => {
    setData(data.filter((_, idx) => idx !== i));
  };

  /* 🧩 UI */
  return (
    <div className="container mt-4" onClick={!audioUnlocked ? unlockAudio : null}>
      {!audioUnlocked && (
        <div className="alert alert-warning text-center">
          🔊 Click anywhere to enable alarm sound
        </div>
      )}

      <form onSubmit={submitData} className="row g-2 justify-content-center">
        <div className="col-md-3">
          <input
            className="form-control"
            placeholder="Task"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div className="col-md-2">
          <input
            type="time"
            className="form-control"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>

        <div className="col-md-2">
          <input
            type="time"
            className="form-control"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        <div className="col-md-2">
          <button className="btn btn-primary w-100">
            {editIndex !== null ? "Update" : "Add"}
          </button>
        </div>
      </form>

      <div className="table-responsive mt-4">
        <table className="table table-bordered text-center">
          <thead className="table-danger">
            <tr>
              <th>#</th>
              <th>Task</th>
              <th>Start</th>
              <th>End</th>
              <th>Countdown</th>
              <th>Edit</th>
              <th>Del</th>
            </tr>
          </thead>
          <tbody className="table-info">
            {data.map((t, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{t.text}</td>
                <td>{t.startTime || "--"}</td>
                <td>{t.endTime || "--"}</td>
                <td>{getCountdown(t.endTime)}</td>
                <td onClick={() => editTask(i)} style={{ cursor: "pointer" }}>
                  <FontAwesomeIcon icon={faEdit} />
                </td>
                <td onClick={() => deleteTask(i)} style={{ cursor: "pointer" }}>
                  <FontAwesomeIcon icon={faTrash} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TodoLists;
