import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Robot from '../Robot.jsx';

function HomePage({user}){
    const [links, setLinks] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        async function getLinks(){
            try{
                const response = await fetch("/api/links/all", {credentials: "include"});
                const data = await response.json();
                if(!response.ok){
                    return setError(data.error || "Could not load links");
                }
                setLinks(data);
            }
            catch{
                setError("Could not reach network");
            }
        }
        getLinks();
    }, []);

    async function deleteLink(id){
        setError('');
        try{
            const response = await fetch(`/api/links/${id}`, {method: "DELETE", credentials: "include"});
            if(!response.ok){
                const data = await response.json();
                return setError(data.error || "Could not delete link");
            }
            setLinks((current) => current.filter((link) => link.id !== id));
        }
        catch{
            setError("Could not reach network");
        }
    }

    return(
        <main className="wide">
            <div className="page-head">
                <Robot color="#5AB0FF" size={84} />
                <h1>All Links</h1>
            </div>
            {user && <p>Signed in as {user.email}</p>}
            {error && <p role="alert">{error}</p>}
            <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Short link</th>
                        <th>Original URL</th>
                        <th>Description</th>
                        <th>Visits</th>
                        <th>Last visit</th>
                        {user && <th></th>}
                    </tr>
                </thead>
                <tbody>
                    {links.map((link) => (
                        <tr key={link.id}>
                            <td><a href={link.short_url} target="_blank" rel="noreferrer">{link.short_key}</a></td>
                            <td><a href={link.original_url} target="_blank" rel="noreferrer">{link.original_url}</a></td>
                            <td>{link.description}</td>
                            <td>{link.visits}</td>
                            <td>{link.last_visit}</td>
                            {user && (
                                <td>
                                    {link.user_id === user.id && (
                                        <button onClick={() => deleteLink(link.id)}>Delete</button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            {links.length === 0 && !error && (
                <p className="empty"><Robot color="#3DDC97" size={56} />No links yet. <Link to="/create">Create the first one.</Link></p>
            )}
            </div>
        </main>
    );
}

export default HomePage;
