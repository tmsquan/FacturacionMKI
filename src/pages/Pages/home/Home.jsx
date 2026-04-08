import { motion } from 'motion/react';
//import ReportViewerModal from "../../../Layouts/ReportLayout/ReportViewerModal";
//import Export from '../NuevoIngreso/export/Export';

import logo from '../../../assets/images/pandadev/logo-u.png';
const Home = () => {
  return (
    <>
      <div className="row">
        <div className="col-1 col-xl"></div>
        <div className="col-10 col-xl">
          <div className="position-fixed top-50 start-50 translate-middle">
            <motion.div
              initial={{
                scale: 0,
                height: 0,
                //opacity:0
              }}
              transition={{
                type: 'spring',
                bounce: 0.52,
                damping: 10,
                //stiffness: 75
                //mass: 0.5
                //visualDuration: 3,
              }}
              animate={{
                //opacity:1,
                scale: 1,
                height: 'auto',
              }}
            >
              <img
                style={{
                  width: '300px',
                  height: '300px',
                }}
                id="imagen"
                src={logo}
                alt="Imagen a animar"
              />
            </motion.div>
          </div>
        </div>
        <div className="col-1 col-xl"></div>
      </div>
      {/* <ReportViewerModal
                show={true}
                urlReport={"Academica/RegistroAcademico/Archivo/Test"}
                modalTitle="Reporte Test"
                params={{prm_carrera:3}}
                innerException=""
                onHide={(e) => { }}
            /> */}

      {/* <Export show={true} fromDate={null} onHide={(e) => setShowModalExport(false)} /> */}
    </>
  );
};

export default Home;
