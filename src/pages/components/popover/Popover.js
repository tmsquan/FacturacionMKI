import React from 'react';
import { Button, UncontrolledPopover, PopoverHeader, PopoverBody } from 'reactstrap';

export const AppPopover = ({
  target,
  placement = 'right',
  header,
  children,
  trigger,
  autohide,
}) => (
  <UncontrolledPopover placement={placement} target={target} trigger={trigger} autohide={autohide}>
    {header ? <PopoverHeader>{header}</PopoverHeader> : null}
    <PopoverBody>{children}</PopoverBody>
  </UncontrolledPopover>
);
/*<!-- Buttons with Label -->
<Button color="primary" className="btn-label"> <i className="ri-user-smile-line label-icon align-middle fs-16 me-2"></i> Primary </Button>

<Button color="success" className="btn-label"> <i className="ri-check-double-line label-icon align-middle fs-16 me-2"></i> Success </Button>

<Button color="warning" className="btn-label"> <i className="ri-error-warning-line label-icon align-middle fs-16 me-2"></i> Warning </Button>

<!-- Rounded with Label -->
<Button color="primary" className="btn-label rounded-pill"> <i className="ri-user-smile-line label-icon align-middle fs-16 me-2"></i> Primary </Button>

<Button color="success" className="btn-label rounded-pill"> <i className="ri-check-double-line label-icon align-middle fs-16 me-2"></i> Success </Button>
<button class="btn-label rounded-pill px-4  btn btn-info btn-sm"><i class="ri-check-double-line label-icon align-middle fs-16 me-2"></i>Ver estados</button>
<Button color="warning" className="btn-label rounded-pill"> <i className="ri-error-warning-line label-icon align-middle fs-16 me-2"></i> Warning </Button>

<!-- Buttons with Label Right -->
<Button color="primary" className="btn-label right"> <i className="ri-user-smile-line label-icon align-middle fs-16 ms-2"></i> Primary </Button>

<Button color="success" className="btn-label right rounded-pill"> <i className="ri-check-double-line label-icon align-middle rounded-pill fs-16 ms-2"></i> Success </Button>
 */
export const PopoverButton = ({ id, color = 'light', text, icon, ...rest }) => (
  <Button color={color} id={id} {...rest}>
    {icon}
    {text}
  </Button>
);

export const PopoverWithButton = ({
  id,
  buttonText,
  icon,
  buttonColor = 'light',
  placement = 'right',
  header,
  children,
  trigger,
  autohide,
  buttonProps, // opcional: props extra para el Button
  popoverProps, // opcional: props extra para UncontrolledPopover
}) => (
  <>
    <PopoverButton
      id={id}
      color={buttonColor}
      text={buttonText}
      icon={icon}
      {...(buttonProps || {})}
    />
    <UncontrolledPopover
      placement={placement}
      target={id}
      trigger={trigger}
      autohide={autohide}
      {...(popoverProps || {})}
    >
      {header ? <PopoverHeader>{header}</PopoverHeader> : null}
      <PopoverBody>{children}</PopoverBody>
    </UncontrolledPopover>
  </>
);

// (opcional) default export si quieres también importar el componente completo
const Popover = () => null;
export default Popover;
