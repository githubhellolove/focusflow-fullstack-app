import { useState, useEffect } from "react";

function App() {

  const [tasks,setTasks] = useState([]);
  const [text,setText] = useState("");

  const load = async ()=>{
    const r = await fetch("http://localhost:5000/tasks");
    setTasks(await r.json());
  };

  const add = async ()=>{
    if(!text.trim()) return;

    await fetch("http://localhost:5000/tasks",{
      method:"POST",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({task:text})
    });

    setText("");
    load();
  };

  useEffect(()=>{load()},[])

  return (
    <div style={{
      maxWidth:500,
      margin:"50px auto",
      fontFamily:"Arial"
    }}>

      <h1 style={{textAlign:"center"}}>FocusFlow</h1>

      <div style={{display:"flex",gap:10}}>
        <input
          value={text}
          style={{flex:1,padding:10}}
          onChange={e=>setText(e.target.value)}
          placeholder="Enter task"
        />

        <button style={{padding:"10px 20px"}} onClick={add}>
          Add
        </button>
      </div>

      <div style={{marginTop:30}}>
        {tasks.map((t,i)=>(
          <div key={t.id || i} style={{
            padding:12,
            border:"1px solid #ddd",
            marginBottom:10,
            display:"flex",
            justifyContent:"space-between",
            borderRadius:6,
            background: t.done ? "#f3f3f3" : "white"
          }}>

            <div style={{display:"flex",gap:10,alignItems:"center"}}>

              <input
                type="checkbox"
                checked={t.done===1}
                onChange={async ()=>{
                  await fetch(`http://localhost:5000/tasks/${t.id}`,{
                    method:"PUT"
                  });
                  load();
                }}
              />

              <span style={{
                textDecoration: t.done ? "line-through" : "none"
              }}>
                {t.task}
              </span>

            </div>

            <button onClick={async ()=>{
              await fetch(`http://localhost:5000/tasks/${t.id}`,{
                method:"DELETE"
              });
              load();
            }}>
              Delete
            </button>

          </div>
        ))}
      </div>

    </div>
  );
}

export default App;