import PropTypes from 'prop-types';
import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import { useProfile } from '../../Components/Hooks/UserHooks.js';
import { logoutUser } from '../../slices/thunks';
import { apiError } from '../../slices/auth/login/reducer';
import { resetSystem } from '../../slices/auth/system/reducer';
//redux
import { useSelector, useDispatch } from 'react-redux';

import withRouter from '../../Components/Common/withRouter';
import { createSelector } from 'reselect';

const Logout = (props) => {
  const dispatch = useDispatch();
  const { isUserLogout } = useProfile();
  const params = new URLSearchParams(props.router.location.search || '');
  const q = params.get('q');

  /*const logoutData = createSelector(
    (state) => state.Login,
    (isUserLogout) => isUserLogout.isUserLogout
  );
  // Inside your component
  const isUserLogout = useSelector(logoutData);*/

  useEffect(() => {
    dispatch(logoutUser());
    dispatch(resetSystem());

    if (String(q) === '1') dispatch(apiError('Sesión Expirada'));
  }, [dispatch]);

  if (isUserLogout) {
    return <Navigate to="/login" />;
  }

  return <></>;
};

Logout.propTypes = {
  history: PropTypes.object,
};

export default withRouter(Logout);
