import React from "react";
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import '../../App.css';

/** Pasek nawigacji */
function Topbar () {

  // RETURN
  ///////////////////////////////////////////////////////
  return (
    <Navbar maxheight="60" fixed="top" bg="dark" data-bs-theme="dark" className="navbar-custom bg-body-tertiary">
      <Container fluid>

        <Navbar.Brand>ZOO</Navbar.Brand>

        <Navbar.Toggle aria-controls="navbarScroll" />

        <Navbar.Collapse id="navbarScroll">
          <Nav
            className="me-auto my-2 my-lg-0"
            style={{ maxHeight: '100px' }}
            navbarScroll
          >
            <Nav.Link href="/">Start</Nav.Link>

            <NavDropdown title="Harmonogramy" id="navbarScrollingDropdown1">
              <NavDropdown.Item href="/Harmonogram">Harmonogramy</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="/Harmonogram/Karmienie">
                Plan Karmienia
              </NavDropdown.Item>
              <NavDropdown.Item href="/Harmonogram/Pracownicy">
                Plany Pracowników
              </NavDropdown.Item>
            </NavDropdown>

            <NavDropdown title="Archiwum" id="navbarScrollingDropdown2">
              <NavDropdown.Item href="/Archiwum">Archiwum</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="/Archiwum/Pracownicy">
                Pracownicy
              </NavDropdown.Item>
              <NavDropdown.Item href="/Archiwum/Zwierzeta">
                Zwierzeta
              </NavDropdown.Item>
            </NavDropdown>

            <Nav.Link href="/Zestawienia/Godziny">
              Zestawienia
            </Nav.Link>

          </Nav>
          
          <Nav class="nav navbar-nav navbar-right">
            <Nav.Link href="/GodzinyOtwarcia">
              Zmien godziny otwarcia
            </Nav.Link>
          </Nav>

        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Topbar;
