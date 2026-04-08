import { useState } from 'react';
import { Col, Container, Row, ListGroup, ListGroupItem } from 'reactstrap';
import BreadCrumb from '../../../Components/Common/BreadCrumb';
import ReportViewerModal from '../../../Layouts/ReportLayout/ReportViewerModal';
//import { useProfile } from '../../../Components/Hooks/UserHooks';
import listReportes from '../../../common/data/reportes.json';

const index = () => {
  document.title = 'Reportes NI | ' + process.env.REACT_APP_APPNAME;
  const [activeItem, setActiveItem] = useState(null);
  const [urlReport, setUrlReport] = useState(null);
  const [showReporte, setShowReporte] = useState(false);
  const [titleHead, setTitleHead] = useState('Reporte PandaDev');

  const handleChangeItem = (e, o) => {
    setActiveItem(o.codigo);
    setUrlReport(o.url);
    setTitleHead(o.nombre);
    setShowReporte(true);
  };
  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb title="Reportes" pageTitle="Nuevo Ingreso" />
        <Row>
          <Col xs={12}>
            <ListGroup>
              {(listReportes || [])
                .filter((f) => f.estado == 1)
                .map((o, i) => (
                  <ListGroupItem key={i} tag="button" className={`list-group-item-action ${o.codigo == activeItem ? 'active' : ''}`} onClick={(e) => handleChangeItem(e, o)}>
                    <i className="ri-file-copy-2-line align-middle me-2"></i>
                    {o.nombre}
                  </ListGroupItem>
                ))}
            </ListGroup>

            <ReportViewerModal
              show={showReporte}
              urlReport={urlReport}
              modalTitle={titleHead}
              params={
                {
                  /*prm_carrera:3*/
                }
              }
              innerException=""
              onHide={(e) => {
                setShowReporte(false);
              }}
            />
            {/* <ReportViewerModal
                            show={true}
                            urlReport={"Certificacion/Equivalencia Externa/EE-MAIN"}
                            modalTitle="Reporte PandaDev"
                            params={{prm_per_codigo:67924,prm_pla_graduando:41,prm_not_minima:6.00}}
                            innerException=""
                            onHide={(e) => { }}
                        /> */}
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default index;
