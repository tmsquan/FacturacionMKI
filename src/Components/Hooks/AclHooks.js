import { toast } from "react-toastify";
import { useAuthSystem } from "./AuthHooks";
import { MessageTitle, OperacionUsuario } from "../../common/constants"
import { useProfile } from "./UserHooks";

const useAcl = () => {
    const { userProfile } = useProfile();
    const { authList } = useAuthSystem();
    
    /** Consulta de Acceso ACL - Function
     * @param { OperacionUsuario } operation - Enum de Tipo de Operación de usuario.
     * @param { String }  resource - Recurso a válidar, componenente, control
     * @param { Boolean }  showMessage - Mostrar mensaje de error de autorización
     * @return { Boolean }  Acceso Permitido
     */
    const IsGranted = (operation, resource, showMessage = true) =>{
        var isValid =  false
        
        const warningnotify = () => toast.error(MessageTitle.MSG_NO_AUTORIZADO,{ 
            position: "top-center" ,
            hideProgressBar: false, 
            closeOnClick: false 
        });

        if(userProfile.usr_superusuario){
            isValid = true;
        }else{

            isValid =  true; 
            // authList.some(aus =>
            //     aus.aus_llave.toUpperCase() === resource.toUpperCase()
            //     && aus.acs_nombre.toUpperCase() === operation.toUpperCase());
        }

        if(!isValid && showMessage)
            warningnotify();
        

        return isValid;
    }


     /** Restricción de Acceso  - Function
     * @param { OperacionUsuario } operation - Enum de Tipo de Operación de usuario.
     * @param { String }  resource - Recurso a válidar, componenente, control
     * @param { Boolean }  showMessage - Mostrar mensaje de error de autorización
     * @return { Boolean }  Acceso Restringido <True>
     */
    const IsRestricted = (operation, resource, showMessage = true) =>{
        var isRestricted =  false 

        const warningnotify = () => toast.error(MessageTitle.MSG_RESTRINGIDO,{ 
            position: "top-center",
            hideProgressBar: false, 
            closeOnClick: false 
        });


        if(userProfile.usr_superusuario){
            isRestricted = false;
        }else{

            
            //Obtener todas las reestricciones VER
            const hasRestriccion = authList.filter(aus =>
                aus.aus_llave.toUpperCase() === resource.toUpperCase()
                && aus.aus_tipo === TIPO_RESTRICCION.value
                && aus.acs_nombre.toUpperCase() === operation.toUpperCase()
            );

            //Obtener todas las reestricciones VER 
            
            if(hasRestriccion.length  > 0){
                //Si tiene alguna restricción en False => Entonces Retornar False / Anulada Restriccion
                //Si no tiene alguna restricción en False => Entonces Retornar True / que si esta restringido
                isRestricted = !hasRestriccion.some(x=>  x.aro_activo === false)
            }
                
        }

        if(isRestricted && showMessage)
            warningnotify();
        

        return isRestricted;
    }

    return { IsGranted, IsRestricted }
}

export default useAcl;
export { OperacionUsuario }