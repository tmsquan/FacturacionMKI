import { persistReducer, persistStore } from "redux-persist";
import { LOCAL_STORAGE } from "../config"
import storage from "redux-persist/lib/storage";
import { encryptTransform } from "redux-persist-transform-encrypt"
import rootReducer from "./reducers";
import { configureStore } from "@reduxjs/toolkit";


let persistConfig = {}

if(process.env.NODE_ENV === "development"){
    persistConfig = {
      key: LOCAL_STORAGE.PERSIST_KEY,
      storage
    }
}else{
    persistConfig = {
        key: LOCAL_STORAGE.PERSIST_KEY,
        storage,
        whiteList: ["System, Login", "Academica"],
        transforms:[
            encryptTransform({
                secretKey : LOCAL_STORAGE.SECRET_KEY,
                onError: function(err){}
            })
        ]
    }
}
const persistedReduce =  persistReducer(persistConfig, rootReducer);
const store = configureStore({ 
    reducer: persistedReduce, 
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware({
            immutableCheck: false,
            serializableCheck: false,
        }
    ),
    devTools: true 
});
const persistor =  persistStore(store)

const resetStore = async () => {
    await persistor.flush();
    await persistor.purge();
    localStorage.removeItem(`persist:${LOCAL_STORAGE.PERSIST_KEY}`)
}

export { store, persistor, resetStore}