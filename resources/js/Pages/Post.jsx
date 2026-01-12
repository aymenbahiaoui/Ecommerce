import axios from "axios";
import { useState } from "react";

export default function Post() {
    const [data, setData] = useState(""); 

    const Add = async () => {
        console.log('Data posted', data);
        try {
            const response = await axios.post('http://127.0.0.1:8000/post', { data });
            console.log("Response from API: ", response.data);
        } catch (error) {
            console.error("Error posting data: ", error);
        }
    };

    return (
        <div>
            <input
                type="text"
                placeholder="Nom"
                value={data}
                onChange={(e) => setData(e.target.value)}
            />
            <button onClick={Add}>Add</button>
        </div>
    );
}
