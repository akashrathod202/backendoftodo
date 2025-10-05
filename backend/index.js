const express=require('express')
const Jwt =require("jsonwebtoken");
const fs=require('fs')
const path = require('path');
const JWT_SECRET="havedream"

const app=express()
app.use(express.json());
 

let users = [];
let todos = [];

// authenticaion

 
app.use(express.static(path.join(__dirname, "..", "front end")));

app.get("/start", function (req, res) {
    res.sendFile(path.join(__dirname, "..", "front end", "index.html"));
});


app.post('/signup', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password cannot be empty" });
    }

    const existingUser = users.find(user => user.username === username);
    if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
    }

    users.push({ username, password });
    console.log("Users:", users);

    res.json({ message: "Signup successful" });
});

// Signin route
app.post('/signin', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password cannot be empty" });
    }

    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        return res.status(403).json({ message: "Invalid username or password" });
    }

    const token=Jwt.sign({username:user.username},JWT_SECRET ,{ expiresIn: '1h' })
    res.json({ message: "Welcome back! You have logged in successfully.", token });
});

 

 

function auth(req,res,next){
 const token=req.headers.token;
if(!token) return res.status(404).json({message:"Unautorized"})

Jwt.verify(token, JWT_SECRET, (err,decoded)=>{
    if(err) return res.status(401).json({message:"Unauthorized"})
    req.user=decoded
    next()
})

   
}


function logger(req, res, next) {
    if (req.user && req.user.username) {
        const timestamp = new Date().toString();
        const username = req.user.username;
        const log = `[${timestamp}] ${req.method} request from user: ${username}`;
        fs.appendFile("new.txt", log + "\n", err => {
            if (err) console.error("Failed to write log:", err);
        });
    }
    next();
}


// app.get('/me',auth,logger,function(req,res){
//   res.json({username:req.user.username})
// })

 

app.post('/add',auth,function(req,res){
    const  newtodo={
        id:Date.now(),
        title:req.body.title,
        username:req.user.username

    }

    todos.push(newtodo);
    res.status(201).json(newtodo)
    console.log(todos)
})


app.get('/todos',auth,function(req,res){
   const usertodo=todos.filter(tods=> tods.username ===  req.user.username)
    res.status(201).json( {
         todos
    })
})


app.put('/update/:id',auth,function(req,res){
    const id = parseInt(req.params.id);
    const username = req.user.username;
    const newTitle = req.body.title;

    const index=todos.findIndex(todo=>todo.id === id && todo.username === username);
    if(index === -1){
        return res.status(404).json({message:"Todo not found"})
    }

    todos[index].title=newTitle;
    res.json(todos[index])
})

app.delete('/deletes/:id',auth, function(req,res){
    const id = parseInt(req.params.id);   // converts id from string → number
    const username = req.user.username;   // assuming you set req.user from auth middleware
    
const index=todos.findIndex(todo=>todo.id === id && todo.username === username);
if(index === -1){
    return res.status(404).json({
        message:"todo not found"
    })
}
    todos.splice(index,1);
    res.json({message:"todo deleted successfully"})
 
})

 


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
