import React from "react";
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router"
import { Sidebar, Menu, MenuItem, menuClasses } from 'react-pro-sidebar';
import Button from 'react-bootstrap/Button';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import Harmonogram from './components/Harmonogram/Harmonogram.js';
import KarmienieHarmonogram from './components/Harmonogram/KarmienieHarmonogram.js';
import ListaHarmonogram from './components/Harmonogram/ListaHarmonogram.js';

import Archiwum from './components/Archiwum/Archiwum.js';
import Tabela from "./components/Archiwum/Tabela.js";

import Zestawienie from "./components/Zestawienia/Zestawienie.js";

import Formularz from "./components/Formularze/Formularz.js";
import ZmienGodziny from "./components/Formularze/ZmienGodziny.js";

import Topbar from "./components/Inne/Topbar.js";

/** Główna aplikacja zawierająca całą strukture strony */
function App() {

  // VARIABLES
  ///////////////////////////////////////////////////////

  //navigation
  const location = useLocation();

  //sidebar
  /** Zmienna ustalająca obecność paska bocznego na podstawie lokalizacji użytkownika */
  const showSidebar = !["/", "/Harmonogram", "/Archiwum", "/GodzinyOtwarcia"].includes(location.pathname);
  /** Dynamiczne otwieranie paska bocznego */
  const [collapsed, setCollapsed] = useState(true);
  /** Szerokość paska bocznego */
  const [w, setW] = useState(80);

  /** Obecny tryb użytkowania: "", "Dodaj", "Usun" */
  const [mode, setMode] = useState("");

  //modal
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState("Formularz");
  /** Pola danych w formularzu */
  const [formFields, setFormFields] = useState([]);
  /** Typ danych pobieranych z backendu */
  const [formTable, setFormTable] = useState("");


  // FUNCTIONS
  ///////////////////////////////////////////////////////

  //modal
  function handleClose () {
    setShowForm(false);
    setCollapsed(true);
  } 

  /**
  * Pokazuje formularz
  * @param {string} title Nagłówek formularza
  */
  function handleShow (title) {
    setFormTitle(title)
    setShowForm(true)
  };

  /**
  * Zmiana trybu 
  * @param {string} newMode Nowy tryb
  */
  function handleModeChange(newMode){
    const n = mode === newMode ? "" : newMode;
    setMode(n);
  };

  /**
  * Ustawienie danych w formularzu
  * @param {Array} newColumns Kolumny z danymi
  * @param {string} dataType Typ danych pobieranych z backendu
  */
  function setColumns (newColumns, dataType) {
    setFormFields(newColumns);
    
    setFormTable(dataType);
  };

  //sidebar
  /** Dynamiczne ustawienie szerokości paska bocznego w przypadku najechania myszką */
  useEffect(() => {
    const handleMouseMove = (event) => {
      if(!showForm){
        if (event.clientX <= w && event.clientY >= 60) {
          setCollapsed(false);
        } else {
          setCollapsed(true);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };

  }, [w, showForm]);

  useEffect(() => {
    setW(collapsed ? 80 : 200);
  }, [collapsed]);

  // APP
  ///////////////////////////////////////////////////////
  return (
    <div className="App">
      
      <Topbar/>

      {showSidebar &&
      <Sidebar
          width="200px"
          collapsed={collapsed}
          backgroundColor="#B2A3B5"
          transitionDuration={900}
          style={{
          position: "fixed",
          margin: "auto",
          height: "100%",
          zIndex: 1000,
          }}
      >

        <Menu
            rootStyles={{
            [`.${menuClasses.icon}`]: {
                backgroundColor: '#91818A',
                color: '#FAF8D4',
            },
            }}
        >
          
          {(location.pathname === '/Harmonogram/Pracownicy' || location.pathname === '/Harmonogram/Karmienie') ? (
            <div>
              <MenuItem icon={<img src="/icons/i_addCircle.png" width="20px"/>} onClick={() => handleModeChange("Dodaj")}>Dodaj</MenuItem>
              <MenuItem icon={<img src="/icons/i_deleteCircle.png" width="20px"/>} onClick={() => handleModeChange("Usun")}>Usuń</MenuItem>
            </div>
          ) : ( (location.pathname === "/Zestawienia/Godziny" || location.pathname === "/Zestawienia/Karmienia" || location.pathname === "/Zestawienia/KarmieniaNieprzypisane") ?
          (
            <div>
              <br/>
            <div>
              <Link to="/Zestawienia/Godziny" style={{ textDecoration: 'none', color: 'inherit' }}>
                <MenuItem>Godziny Pracy</MenuItem>
              </Link>
            </div>
            <hr/>
            <div>
            <Link to="/Zestawienia/Karmienia" style={{ textDecoration: 'none', color: 'inherit' }}>
              <MenuItem>Karmienia</MenuItem>
            </Link>
            <br/>
            <Link to="/Zestawienia/KarmieniaNieprzypisane" style={{ textDecoration: 'none', color: 'inherit' }}>
              <MenuItem>
              Karmienia<br/>
              bez przypisań
              </MenuItem>
            </Link>
            </div>
            <hr/>
            </div>
          ) : (
            <div>
              <MenuItem icon={<img src="/icons/i_addCircle.png" width="20px"/>} onClick={() => handleShow("Dodaj")}>Dodaj</MenuItem>
            </div>
          )
          )}
        </Menu>

      </Sidebar>}



      <Formularz title={formTitle} fields={formFields} dataTable={formTable} show={showForm} onHide={handleClose}/>

      <div className={showSidebar? "okno" : "okno-no-sidebar"}>
      
      {!showSidebar && (location.pathname !== "/GodzinyOtwarcia") && <h2>ZOO PLANNER</h2>}

      {location.pathname === '/' && (
      <nav>
        <br/>
        <p><Button className="btn btn-primary" as={Link} to="/Harmonogram">Harmonogramy</Button></p>
        <p><Button className="btn btn-primary" as={Link} to="/Archiwum">Archiwum</Button></p>
        <p><Button className="btn btn-primary" as={Link} to="/Zestawienia/Godziny">Zestawienia</Button></p>
      </nav>
      )}

      <Routes>
        <Route path="*"/>
        <Route path="/Harmonogram" element={<ListaHarmonogram/>}/>
        <Route path="/Harmonogram/Pracownicy" element={<Harmonogram mode={mode}/>}/>
        <Route path="/Harmonogram/Karmienie" element={<KarmienieHarmonogram mode={mode}/>}/>
        <Route path="/Archiwum" element={<Archiwum/>}/>
        <Route path="/Archiwum/Pracownicy" element={<Tabela data_type={"pracownicy"} passColumnsUp={setColumns}/>}/>
        <Route path="/Archiwum/Zwierzeta" element={<Tabela data_type={"zwierzeta"} passColumnsUp={setColumns}/>}/>
        <Route path="/Zestawienia/Godziny" element={<Zestawienie data_type={"zestawienie_godziny"}/>}/>
        <Route path="/Zestawienia/Karmienia" element={<Zestawienie data_type={"zestawienie_karmienia"}/>}/>
        <Route path="/Zestawienia/KarmieniaNieprzypisane" element={<Zestawienie data_type={"zestawienie_karmienia_bez"}/>}/>
        <Route path="/GodzinyOtwarcia" element={<ZmienGodziny/>}/>
      </Routes>

      

      </div>


    </div>
  );
}

/** Opakowanie umożliwiające routing */
export default function AppWrapper() {
  return (
    <Router>
      <App/>
    </Router>
  );
}
