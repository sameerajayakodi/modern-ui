import { take, fork, cancel, call, put, cancelled } from "redux-saga/effects";
import * as actions from "../actions/actions";
import * as api from "../../assets/api";

function loginApi(values) {
  return new Promise(async (resolve, reject) => {
    try {
      const { data } = await api.signIn(values);
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

function registerApi(values) {
  return new Promise(async (resolve, reject) => {
    try {
      // const {data} = await api.ownerRegister(values);
      resolve(null);
    } catch (error) {
      reject(error);
    }
  });
}

// Pulina
function* loginFlow(values) {
  let data;
  try {
    data = yield call(loginApi, values);
    if (data) {
      // .. also inform auth redux that our login was successful
      yield put(actions.getLoginSuccess(data));

      yield put(actions.setRedirectPath("/"));

      // const state = { // OTP page details
      //   startTime: new Date().getTime(),
      // }

      // const mobile = data.data.mobile

      // yield put(actions.setOTPMobile(mobile));

      // // redirect to OTP verification screen
      // yield put(actions.setRedirectPath("/verify-mobile", state));
    } else return null;
  } catch (error) {
    // error? send it to redux
    yield put(actions.getLoginError(error));
  } finally {
    // No matter what, if our `forked` `task` was cancelled
    // we will then just redirect them to login
    if (yield cancelled()) {
      yield put(actions.setRedirectPath("/login"));
    }
  }

  return data;
}

// Pulina
function* otpFlow(values) {
  let data;
  try {
    data = yield call(api.sendOTP, values);
    if (data.status === 200) {
      // .. also inform auth redux that our OTP was successful
      yield put(actions.otpSuccess(data));
      // redirect to Home screen
      yield put(actions.setRedirectPath("/verify-mobile"));
    }
  } catch (error) {
    // error? send it to redux
    yield put(actions.getOTPError(error));
  }
  // finally {
  //   // No matter what, if our `forked` `task` was cancelled
  //   // we will then just redirect them to login

  //   yield put(actions.setRedirectPath("/verify-mobile"));

  // }
}

// original loginFlow function
// function* loginFlow(values) {
//   let data;
//   try {
//     data = yield call(loginApi, values);
//     if (data) {
//       // .. also inform auth redux that our login was successful
//       yield put(actions.getLoginSuccess(data));

//       // .. also inform remember me redux that our login was successful
//       if (values.rememberMe) {
//         let rememberUserData = {
//           usuario: values.username,
//           clave: values.password,
//           recuerdame: values.rememberMe,
//         };
//         yield put(actions.setRememberMe(rememberUserData));
//       } else {
//         yield put(actions.setForgetMe());
//       }
//       // redirect them to login OTP varification!
//       // yield put(actions.setRedirectPath('/verify-login', {state:{token:data?.data?.loginOTPToken, mobile:data?.data?.mobileNumber, startTime: new Date().getTime(), expireTime: data?.data?.loginOTPTokenExpirationTime}}));
//     }
//   } catch (error) {
//     // error? send it to redux
//     yield put(actions.getLoginError(error));
//   } finally {
//     // No matter what, if our `forked` `task` was cancelled
//     // we will then just redirect them to login
//     if (yield cancelled()) {
//       yield put(actions.setRedirectPath("/login"));
//     }
//   }

//   return data;
// }

function* registerFlow(values) {
  let data;
  try {
    data = yield call(registerApi, values);

    // .. also inform auth redux that our login was successful
    yield put(actions.getRegisterSuccess(data));

    // redirect them to OTP verification!
    // yield put(actions.setRedirectPath('/verify-mobile', {state: {mobile: data.data.mobile, token: data?.data.registrationOTPToken, startTime: new Date().getTime(), expireTime: data?.data?.registrationOTPTokenExpirationTime}}));
  } catch (error) {
    // error? send it to redux
    yield put(actions.getLoginError(error));
  } finally {
    // No matter what, if our `forked` `task` was cancelled
    // we will then just redirect them to login
    if (yield cancelled()) {
      yield put(actions.setRedirectPath("/login"));
    }
  }

  return data;
}

function* logout() {
  // dispatches the LOGOUT action
  yield put(actions.getLogout());

  // redirect to the /login screen
  yield put(actions.setRedirectPath("/login"));
}

// Pulina
// function* loginWatcher() {
//   while (true) {
//     const payload = yield take([actions.Types.LOGIN_REQUESTING, actions.Types.REGISTER_REQUESTING]);
//     let task;
//     if (payload.type === actions.Types.LOGIN_REQUESTING) task = yield fork(loginFlow, payload.payload);
//     else if (payload.type === actions.Types.REGISTER_REQUESTING) task = yield fork(registerFlow, payload.payload);

//     const login_error_check = yield take([actions.Types.LOGIN_ERROR, actions.Types.LOGIN_SUCCESS]);
//     if (login_error_check.type === actions.Types.LOGIN_ERROR || login_error_check.type === actions.Types.REGISTER_ERROR) {
//       continue; // reset the watcher
//     }

//     const payload_otp = yield take([actions.Types.OTP_SENDING, actions.Types.LOGOUT]);
//     let task_otp;
//     if (payload_otp.type === actions.Types.OTP_SENDING) task_otp = yield fork(otpFlow, payload_otp.payload);
//     else if (payload_otp.type === actions.Types.LOGOUT) continue; // reset the watcher

//     const action = yield take([actions.Types.LOGOUT, actions.Types.LOGIN_ERROR]);
//     if (action.type === actions.Types.LOGOUT) {
//       yield cancel(task);
//       yield cancel(task_otp);
//     }
//     yield call(logout);
//   }
// }

function* loginWatcher() {
  while (true) {
    const payload = yield take([actions.Types.LOGIN_REQUESTING, actions.Types.LOGIN_ERROR, actions.Types.OTP_SENDING]);

    let task;

    if (payload.type === actions.Types.LOGIN_REQUESTING) {
      task = yield fork(loginFlow, payload.payload);
    } else if (payload.type === actions.Types.OTP_SENDING) {
      task = yield fork(otpFlow, payload.payload);
    } else if (payload.type === actions.Types.LOGIN_ERROR) {
      continue;
    }
  }
}

const authSagas = [fork(loginWatcher)];

export default authSagas;
