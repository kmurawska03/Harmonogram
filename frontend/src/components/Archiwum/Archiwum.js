import React from "react";
import { Link } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import '../../App.css';

/** Strona zawierająca spis prostych tabel */
const Archiwum = () => {

    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div>
            <br/>
            <p><Button class="btn btn-primary" as={Link} to="/Archiwum/Pracownicy">Wyświetl pracowników</Button></p>
            <p><Button class="btn btn-primary" as={Link} to="/Archiwum/Zwierzeta">Wyświetl zwierzęta</Button></p>
            <br/>
            <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
        </div>
    )
}

export default Archiwum;