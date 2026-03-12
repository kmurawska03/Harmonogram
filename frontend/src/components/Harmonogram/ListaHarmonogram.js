import React from "react";
import { Link } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import '../../App.css';

/** Strona zawierająca spis harmonogramów */
const ListaHarmonogram = () => {

    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div>
            <br/>
            <p><Button class="btn btn-primary" as={Link} to="/Harmonogram/Karmienie">Harmonogram karmienia</Button></p>
            <p><Button class="btn btn-primary" as={Link} to="/Harmonogram/Pracownicy">Plany pracowników</Button></p>
            <br/>
            <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
        </div>
    )
}

export default ListaHarmonogram;