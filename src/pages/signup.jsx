import {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import Robot from '../Robot.jsx';

function SignUpPage({setUser}){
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
            const response = await fetch("/api/signup", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                credentials: "include",
                body: JSON.stringify({email, password}),
            });

            const data = await response.json();
            if(!response.ok){
                return setError(data.error || "You did not successfully sign up");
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
                <Robot color="#3DDC97" size={110} />
                <p className="bubble">New here? Make an account to start shortening.</p>
            </div>
            <h1>Sign Up</h1>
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
                    {loading ? "Signing up..." : "Sign Up"}
                </button>

                <button type="button" onClick={() => navigate("/login")}>Back to Sign In</button>
            </form>
        </main>
    );
}

export default SignUpPage;
