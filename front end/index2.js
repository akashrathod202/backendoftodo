 

  async function Start(){
    try{

    
    await axios.get("http://localhost:3000/start");
    document.querySelector(".signup").style.display = "block";
    document.getElementById("Start").style.display="none"
 }
 catch(err){
  console.log(err,"error")
 }
}

async function signup() {
  const username = document.getElementById("signup-user").value;
  const password = document.getElementById("signup-pass").value;

  if (!username || !password) {
    alert("Enter the credentials");
    return;
  }

  try {
    const res = await axios.post("http://localhost:3000/signup", { username, password });
    console.log(res);
    if(res){
      document.querySelector(".signup").style.display="none"
      document.querySelector(".Login").style.display = "block";
    }
    alert("Signup successful");
  } catch (error) {
    alert("Signup failed");
  }
}

async function signin() {
  const username = document.getElementById("Login-user").value;
  const password = document.getElementById("Login-pass").value;

  if (!username || !password) {
    alert("Enter the credentials");
    return;
  }

  try {
    const res = await axios.post("http://localhost:3000/signin", { username, password });
    const token = res.data.token;
    localStorage.setItem("token", token);

    document.getElementById("todo-section").style.display = "block";
    document.querySelector(".Login").style.display = "none";
   

    alert("Signed in");
    logoutbtn();
    loadtodo(); // later if needed
  } catch (error) {
    alert("Signin Failed");
  }
}
 

function logoutbtn() {
  if (!document.getElementById("logout-btn")) {
    const logoutcontainer = document.getElementById("logout");
    const logoutbtn = document.createElement("button");
    logoutbtn.id = "logout-btn";
    logoutbtn.innerText = "Logout";
    document.getElementById("todo-section").style.display = "none";
    document.getElementById("Start").style.display="block"
    logoutbtn.onclick = () => {
      localStorage.removeItem("token");
      logoutcontainer.removeChild(logoutbtn);
    };
    logoutcontainer.appendChild(logoutbtn);
  }
}

/* ✅ FIXED ADD TODO FUNCTIONALITY */
async function addTodo() {
  const input = document.getElementById("todo-input");
  const value = input.value.trim();
  if (!value) return alert("Enter a task");

  const token = localStorage.getItem("token");
  try {
    const response = await axios.post(
      "http://localhost:3000/add",
      { title: value },                   // send title as backend expects
      { headers: { token } }
    );
    const id=response.data.id
    console.log(id)
    rendertodo(response.data,id);
    input.value = "";
  } catch (error) {
    console.error(error);
    alert("Failed to add todo");
  }
}

async function  loadtodo() {
  console.log("op")
}

function rendertodo(todo,id) {
  console.log("Todo added:", todo);
  const list = document.getElementById("todo-list");
  const li = document.createElement("li");
  li.textContent = todo.title;
  li.id=(`todo-${id}`)
  list.appendChild(li);

  const delbtn=document.createElement("button")
  delbtn.textContent='DELETE'
  delbtn.onclick=()=>Deletes(todo.id);

  const upbtn=document.createElement("button")
  upbtn.textContent='UPDATE'
  upbtn.onclick=()=>updates(todo.id,todo.title);

  li.appendChild(delbtn)
  li.appendChild(upbtn)
  list.appendChild(li)
}


 async function updates(id,oldtodo){
    const token = localStorage.getItem("token");
    const newTitle=prompt("Enter updated task:",oldtodo);
    if(!newTitle || !newTitle.trim())
      return;

  try {
    const response = await axios.put(
      `http://localhost:3000/update/${id}`,
      { title:newTitle },                   // send title as backend expects
      { headers: { token } }
    );

    const li = document.getElementById(`todo-${id}`);
    if (li) li.firstChild.textContent = response.data.title;
 } catch (error) {
  console.error("update error:", error);
 }

}

  async function Deletes(id){
  const token = localStorage.getItem("token");
  console.log(token)
  try {
    const response = await axios.delete(
      `http://localhost:3000/deletes/${id}`,                  
      { headers: { token } }
    );
    
    const li = document.getElementById(`todo-${id}`);
    if(li){
      li.remove()
    }

    console.log("Deleted:",response.data)
 }
 catch (error) {
  console.error("Delete error:", error);
 }
}
