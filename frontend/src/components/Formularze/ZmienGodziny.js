import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import '../../App.css';

/** Formularz zmiany godzin otwarcia */
const ZmienGodziny = () => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const dniTygodnia = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
    const [godziny, setGodziny] = useState(
        dniTygodnia.reduce((acc, dzien) => ({ ...acc, [dzien]: ["09:00:00", "09:00:00"] }), {})
    );
    const [czyOtwarte, setCzyOtwarte] = useState(
        dniTygodnia.reduce((acc, dzien) => ({ ...acc, [dzien]: true }), {})
    );

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /**
     * Zaokrąglanie do najbliższej odpowiedniej godziny (9:00, 9:30 etc)
     * @param {string} timeString Podana godzina
     */
    const roundToNearestHalfHour = (timeString) => {
        const [hours, minutes] = timeString.split(":").map(Number);
        const totalMinutes = hours * 60 + minutes;

        const roundedMinutes = Math.round(totalMinutes / 30) * 30;
        const roundedHours = Math.floor(roundedMinutes / 60);
        const roundedMinutesFinal = roundedMinutes % 60;

        return `${String(roundedHours).padStart(2, "0")}:${String(roundedMinutesFinal).padStart(2, "0")}`;
    };

    /** Podranie danych odnośnie aktualnych godzin otwarcia */
    useEffect(() => {
        fetch('/godziny_otwarcia')
            .then(response => response.json())
            .then(data => {
                const fetchedGodziny = dniTygodnia.reduce((acc, dzien) => {
                    if (data[dzien]) {
                        let start_time = data[dzien][0] || "09:00:00";
                        let end_time = data[dzien][data[dzien].length - 1] || "09:00:00";
                        const [h, m] = end_time.split(':').map(Number);
                        const newEndTime = new Date(0, 0, 0, h, m + 30, 0);
                        end_time = `${String(newEndTime.getHours()).padStart(2, '0')}:${String(newEndTime.getMinutes()).padStart(2, '0')}:00`;

                        if (start_time === end_time) {
                            acc[dzien] = ["09:00:00", "09:00:00"];
                            setCzyOtwarte(prev => ({ ...prev, [dzien]: false }));
                        } else {
                            acc[dzien] = [start_time, end_time];
                        }
                    } else {
                        acc[dzien] = ["09:00:00", "09:00:00"];
                        setCzyOtwarte(prev => ({ ...prev, [dzien]: false }));
                    }
                    return acc;
                }, {});

                setGodziny(fetchedGodziny);
            })
            .catch((error) => {
                console.error("Błąd przy pobieraniu godzin otwarcia:", error);
            });
    }, []);

    const handleChange = (dzien, index, value) => {
        const roundedValue = roundToNearestHalfHour(value);

        setGodziny((prev) => ({
            ...prev,
            [dzien]: prev[dzien].map((g, i) => (i === index ? roundedValue : g)),
        }));
    };

    const handleCheckboxChange = (dzien) => {
        setCzyOtwarte((prev) => ({
            ...prev,
            [dzien]: !prev[dzien],
        }));
    };

    /** Przesłanie sformatowanych danych do bazy {dzine_tygodnia: [godzina_otwarcia, godzina_zamkniecia]}*/
    const handleSubmit = () => {
        const dataToSend = dniTygodnia.reduce((acc, dzien) => {
            if (czyOtwarte[dzien]) {
                acc[dzien] = godziny[dzien];
            } else {
                acc[dzien] = ["09:00:00", "09:00:00"];
            }
            return acc;
        }, {});

        fetch('/godziny_otwarcia', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataToSend)
        })
        .then(async res => {

            const results = await res.json();
            alert(JSON.stringify(results));

            if (res.ok) {
                window.location.reload();
                return true;
            }

            return false;
        })
    };

    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div>
            <table className="table_invisible">
                <thead>
                    <tr>
                        <th>Dzień</th>
                        <th>Godzina otwarcia</th>
                        <th>Godzina zamknięcia</th>
                        <th>Czy otwarte</th>
                    </tr>
                </thead>
                <tbody>
                    {dniTygodnia.map((dzien) => (
                        <tr key={dzien}>
                            <td>{dzien}</td>
                            <td>
                                <input
                                    type="time"
                                    value={godziny[dzien] ? godziny[dzien][0] : "09:00:00"}
                                    onChange={(e) => handleChange(dzien, 0, e.target.value)}
                                    disabled={!czyOtwarte[dzien]}
                                />
                            </td>
                            <td>
                                <input
                                    type="time"
                                    value={godziny[dzien] ? godziny[dzien][1] : "09:00:00"}
                                    onChange={(e) => handleChange(dzien, 1, e.target.value)}
                                    disabled={!czyOtwarte[dzien]}
                                />
                            </td>
                            <td style={{ textAlign: "center" }}>
                                <input
                                    type="checkbox"
                                    checked={czyOtwarte[dzien]}
                                    onChange={() => handleCheckboxChange(dzien)}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p><Button variant="primary" onClick={handleSubmit}>Zapisz godziny</Button></p>
            <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
        </div>
    );
};


export default ZmienGodziny;
