import { useState, useEffect } from 'react'
import BinaryRain from './BinaryRain.jsx'
import Robot from './Robot.jsx'
import { Navigate, Routes, Route, Link } from 'react-router-dom'
import LoginPage from './pages/login.jsx'
import SignUpPage from './pages/signup.jsx'
import HomePage from './pages/home.jsx'
import CreateLinkPage from './pages/createLink.jsx'

function RequireAuth({user, loading, children}){
  if(loading){
    return <p>Loading...</p>;
  }
  if(!user){
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getUser(){
      try{
        const response = await fetch("/api/me", {credentials: "include"});
        if(response.ok){
          setUser(await response.json());
        }
        else{
          setUser(null);
        }
      }
      catch{
        setUser(null);
      }
      finally{
        setLoading(false);
      }
    }
    getUser();
  }, [])

  async function logout(){
    try{
      await fetch("/api/logout", {method: "POST", credentials: "include"});
    }
    finally{
      setUser(null);
    }
  }

  return (
    <>
      <BinaryRain />
      <nav>
        <Link className="brand" to="/home"><Robot size={38} />binlink</Link>
        {user ? (
          <>
            <Link to="/home">Home</Link> <Link to="/create">Create link</Link>{" "}
            <button onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link> <Link to="/signup">Sign up</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/signup" element={<SignUpPage setUser={setUser} />} />
        <Route
          path="/home"
          element={
            <RequireAuth user={user} loading={loading}>
              <HomePage user={user} setUser={setUser} />
            </RequireAuth>
          }
        />
        <Route
          path="/create"
          element={
            <RequireAuth user={user} loading={loading}>
              <CreateLinkPage user={user} />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </>
  )
}

export default App
