import {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import Robot from '../Robot.jsx';

function LoginPage({setUser}){
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    async function onSubmit(event){
        event.preventDefault();
        setError('');

        if(!email.includes('@') || password.length < 8){
            return setError("Enter a valid email and a password of 8+ characters");
        }

        setLoading(true);
        try{
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                credentials: "include",
                body: JSON.stringify({email, password}),
            });

            const data = await response.json();
            if(!response.ok){
                return setError(data.error || "You did not successfully login");
            }
            if(setUser) setUser(data);
            navigate('/home');
        }
        catch{
            setError("Could not reach network");
        }
        finally{
            setLoading(false);
        }
    }

    return(
        <main>
            <div className="mascot-row">
                <Robot color="#5AB0FF" size={110} />
                <p className="bubble">Welcome back! Sign in to see your links.</p>
            </div>
            <h1>Sign In</h1>
            <form onSubmit={onSubmit}>
                <label>Email
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>Password
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </label>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                </button>

                <button type="button" onClick={() => navigate("/signup")}>Sign Up</button>
            </form>
        </main>
    );
}

export default LoginPage;
