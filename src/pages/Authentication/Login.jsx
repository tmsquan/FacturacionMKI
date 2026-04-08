import React, { useEffect, useState } from 'react';
import { Card, CardBody, Col, Container, Input, Label, Row, Button, Form, FormFeedback, Alert, Spinner } from 'reactstrap';
import ParticlesAuth from '../AuthenticationInner/ParticlesAuth.js';

//redux
import { useSelector, useDispatch } from 'react-redux';

import { CatchErrorMessage } from '../../Components/Common/CatchErrorAlert.js';

import { Link } from 'react-router-dom';
import withRouter from '../../Components/Common/withRouter.js';
// Formik validation
import * as Yup from 'yup';
import { useFormik } from 'formik';

// actions
import { loginUser, resetLoginFlag } from '../../slices/thunks.js';

import logoLight from '../../assets/images/logo-light-h.png';
import { createSelector } from 'reselect';
import { isMockAuthEnabled } from '../../helpers/mockLogin';
//import images

const Login = (props) => {
  document.title = 'Login | ' + process.env.REACT_APP_APPNAME;

  const mockAuth = isMockAuthEnabled();

  const dispatch = useDispatch();
  const selectLayoutState = (state) => state;
  const loginpageData = createSelector(selectLayoutState, (state) => ({
    user: state.Login.user,
    error: state.Login.error,
    loading: state.Login.loading,
    errorMsg: state.Login.errorMsg,
  }));
  // Inside your component
  const { user, error, loading, errorMsg } = useSelector(loginpageData);

  const [userLogin, setUserLogin] = useState([]);
  const [passwordShow, setPasswordShow] = useState(false);

  const crearUser = async (user) => {
    let usuario = {};
    usuario.id = user.id_usuario;
    usuario.user = user.usuario;
    usuario.idRol = user.id_rol;
    usuario.rol = user.rol;
    usuario.token = user.token;
    usuario.accessToken = encodeToken(user);
    usuario.state = user.state;

    return {
      usuario: usuario,
      //token: encodeToken(user)
    };
  };

  useEffect(() => {
    if (user && user) {
      const updatedUserData = user.usuario;
      const updatedUserPassword = '';
      setUserLogin({
        email: updatedUserData,
        password: updatedUserPassword,
      });
    }
  }, [user]);

  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      username: mockAuth ? 'demo' : userLogin.username || '',
      clave: mockAuth ? 'demo' : userLogin.clave || '',
    },
    validationSchema: mockAuth
      ? Yup.object({
          username: Yup.string(),
          clave: Yup.string(),
        })
      : Yup.object({
          username: Yup.string().required('Ingrese su nombre de usuario'),
          clave: Yup.string().required('Ingrese la contraseña'),
        }),
    onSubmit: async (values) => {
      dispatch(loginUser(values, props.router.navigate));
    },
  });

  useEffect(() => {
    if (errorMsg) {
      setTimeout(() => {
        dispatch(resetLoginFlag());
      }, 5000);
    }
  }, [dispatch, errorMsg]);

  return (
    <React.Fragment>
      <ParticlesAuth>
        <div className="auth-page-content">
          <Container>
            <Row>
              <Col lg={12}>
                <div className="text-center mt-sm-5 mb-4 text-white-50">
                  <div>
                    <Link to="/" className="d-inline-block auth-logo">
                      <img src={logoLight} alt="" height="75" />
                    </Link>
                  </div>
                  <p className="mt-3 fs-15 fw-medium">{process.env.REACT_APP_MESSAGE}</p>
                </div>
              </Col>
            </Row>

            <Row className="justify-content-center">
              <Col md={8} lg={6} xl={5}>
                <Card className="mt-4 card-bg-fill sha-32">
                  <CardBody className="p-4">
                    <div className="text-center mt-2">
                      <h5 className="text-primary">{process.env.REACT_APP_APPNAME}</h5>
                      <p className="text-muted">Inicia sesión para continuar</p>
                      {mockAuth ? (
                        <p className="text-info small mb-0">
                          Modo demo: puede iniciar sesión sin API; usuario y clave son opcionales (por defecto &quot;demo&quot;).
                        </p>
                      ) : null}
                    </div>
                    {error && error ? (
                      <Alert fade={false} color="danger">
                        {' '}
                        {CatchErrorMessage(error).complete}{' '}
                      </Alert>
                    ) : null}
                    <div className="p-2 mt-4">
                      <Form
                        onSubmit={(e) => {
                          e.preventDefault();
                          validation.handleSubmit();
                          return false;
                        }}
                      >
                        <div className="mb-3">
                          <Label htmlFor="email" className="form-label">
                            Usuario
                          </Label>
                          <Input
                            name="username"
                            className="form-control"
                            placeholder="Ingrese username"
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            value={validation.values.username || ''}
                            invalid={validation.touched.username && validation.errors.username ? true : false}
                            autoComplete="off"
                          />
                          {validation.touched.username && validation.errors.username ? <FormFeedback type="invalid">{validation.errors.username}</FormFeedback> : null}
                        </div>

                        <div className="mb-3">
                          <Label className="form-label" htmlFor="password-input">
                            Contraseña
                          </Label>
                          <div className="position-relative auth-pass-inputgroup mb-3">
                            <Input
                              name="clave"
                              value={validation.values.clave || ''}
                              type={passwordShow ? 'text' : 'password'}
                              className="form-control pe-5"
                              placeholder="Ingrese contraseña"
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              invalid={validation.touched.clave && validation.errors.clave ? true : false}
                              autoComplete="off"
                            />
                            {validation.touched.clave && validation.errors.clave ? <FormFeedback type="invalid">{validation.errors.clave}</FormFeedback> : null}
                            <button
                              className="btn btn-link position-absolute end-0 top-0 text-decoration-none text-muted"
                              type="button"
                              id="password-addon"
                              onClick={() => setPasswordShow(!passwordShow)}
                            >
                              <i className="ri-eye-fill align-middle"></i>
                            </button>
                          </div>
                        </div>
                        <div className="mt-4">
                          <Button color="primary" disabled={loading} className="btn btn-primary w-100" type="submit">
                            {loading ? (
                              <Spinner size="sm" className="me-2">
                                {' '}
                                Loading...{' '}
                              </Spinner>
                            ) : null}
                            Iniciar
                          </Button>
                        </div>

                        <div className="mt-4 text-center">
                          <div className="signin-other-title">
                            <h5 className="fs-13 mb-4 title">
                              {process.env.REACT_APP_COMPANY || "PandaDev"}
                              <strong className="text-danger"></strong>
                            </h5>
                          </div>
                        </div>
                      </Form>
                    </div>
                  </CardBody>
                </Card>

                {/* <div className="mt-4 text-center">
                  <p className="mb-0">
                    ¿No tienes acceso?
                    <Link
                      to="/#"
                      className="fw-semibold text-primary text-decoration-underline"
                    >
                      {" "}
                      Contacte al administrador.{" "}
                    </Link>{" "}
                  </p>
                </div> */}
              </Col>
            </Row>
          </Container>
        </div>
      </ParticlesAuth>
    </React.Fragment>
  );
};

export default withRouter(Login);
