import React, { useState,useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash} from "@fortawesome/free-solid-svg-icons"

const TodoList = () => {
  const [data, setData] = useState(() => {
  return JSON.parse(localStorage.getItem("todos")) || [];
});
  const [initial, setInitial] = useState("");

  // 🔹 Save todos to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(data));
  }, [data]);

  const submitData = (e) => {
    e.preventDefault();

    if (initial.trim() === "") {
      alert("Please fill in the text field correctly...!");
      return;
    }

    setData([...data, initial]); // add new todo
    setInitial(""); // clear input
  };

  const DeltTask=(index)=>{
    const deleteTodo = data.filter((_,i)=> i !==index)
    setData(deleteTodo);
    return;
  }

  return (
    <>
      <form onSubmit={submitData}>
        <input
        className="w-25 rounded border"
          type="text"
          placeholder="Enter your ToDo"
          value={initial}
          onChange={(e) => setInitial(e.target.value)}
        />

        <button className="btn btn-primary ms-3" type="submit">
          Submit
        </button>
      </form>

       <table className="table table-info" style={{margin:'auto', width:'400px', marginTop:'30px',border:'2px solid gray'}} >
            <thead>
                <tr >
                    <th>No.#</th>
                    <th>Tasks</th>
                    <th>Delete</th>
                </tr>
            </thead>
            <tbody>
            {data.map((curvl, i) => (
            
                <tr className="table-success">
                    <td scope="row">{i+1}</td>
                    <td>{curvl}</td>
                    <td onClick={()=>DeltTask(i)}><FontAwesomeIcon icon={faTrash} /></td>
                </tr>
            ))}
            </tbody>
        </table>

    </>
  );
};

export default TodoList;
