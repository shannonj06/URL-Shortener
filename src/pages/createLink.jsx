import { useState } from 'react';
import Robot from '../Robot.jsx';

function CreateLinkPage(){
    const [short, setShort] = useState('');
    const [url, setUrl] = useState('');
    const [short_url, setShortUrl] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event){
        event.preventDefault();
        setError('');
        setShortUrl('');

        try{
            new URL(url);
        }
        catch{
            return setError("Enter a valid URL including http:// or https://");
        }

        setLoading(true);
        try{
            const result = await fetch("/api/createlink", {
                method : 'POST',
                headers : {"Content-Type": "application/json"},
                credentials: "include",
                body : JSON.stringify({url, short}),
            });

            const data = await result.json();
            if(!result.ok){
                return setError(data.error || "Input went wrong");
            }
            setShortUrl(data.short_url);
        }
        catch{
            setError("Server has an issue");
        }
        finally{
            setLoading(false);
        }
    }

    return(
        <main>
            <div className="mascot-row">
                <Robot color="#6ED6B0" size={110} />
                <p className="bubble">Paste a long link and I'll make it tiny.</p>
            </div>
            <h1>Create a Shortened URL</h1>
            <form onSubmit={handleSubmit}>
                <label>Short Key
                    <input
                        type="text"
                        value={short}
                        onChange={(e) => setShort(e.target.value)}
                        required
                    />
                </label>

                <label>Original URL
                    <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                    />
                </label>

                {error && <p role="alert">{error}</p>}
                {short_url && <p>Your link: <a href={short_url}>{short_url}</a></p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create"}
                </button>
            </form>
        </main>
    )
}

export default CreateLinkPage;
