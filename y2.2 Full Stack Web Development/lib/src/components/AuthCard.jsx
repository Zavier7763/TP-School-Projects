import "../styles/AuthCard.css";

const AuthCard = ({ title, children, footer }) => {
    return (
        <div className="page-bg auth-page">
            <div className="auth-main">
                <div className="auth-card">
                    <h2 className="auth-title">{title}</h2>

                    {children}

                    {footer ? <div className="auth-footer">{footer}</div> : null}
                </div>
            </div>
        </div>
    );
};

export default AuthCard;
