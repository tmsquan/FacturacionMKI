import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';



const MySwal = withReactContent(Swal);

export function linkHabilitarInscripcion(event, user, codigo,setMostrar) {
    //console.log('llego');

    //const { userProfile: user } = useProfile();
    let valido = false;

    const msgPortalNoHabilitado = () => {
        MySwal.fire({
            title: `PandaDev te informa`,
            text: 'Fechas de inscripción no habilitadas',
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };

    const msgEstudinateInactivo = () => {
        MySwal.fire({
            title: `PandaDev te informa`,
            text: 'Alumno posee estado inactivo',
            icon: 'info',
            showConfirmButton: true,
            confirmButtonText: "Entendido",
        })
    };

    const estadoVerificar = () => {
        if (user.activo === 0) msgEstudinateInactivo();
        if (user.habilitado === 0) msgPortalNoHabilitado();
    }

    const accesoValido = () => {
        //lo entra si el menu es diferente al codigo
        if (![2].includes(Number(codigo))) return true;

        if (user.problemas && user.problemas.length > 0) {
            if (user.problemas.some(ele => ele.tipo != 9)) {
                valido = false;
            } else {
                valido = true;
            }
        } else {
            valido = true;
        }

        if (!valido) {
            event.preventDefault();
            setMostrar(true);

        } else if (Number(user.habilitado) === 0 || Number(user.activo) === 0) {
            
            event.preventDefault()
            estadoVerificar();
            
        } else {
            return true
        }
    };
    accesoValido();
    /*return (
        <>
            {!accesoValido() ? event.preventDefault() : ''};
        </>
    )*/
};