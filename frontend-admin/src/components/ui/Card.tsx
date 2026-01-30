interface CardProps {
    children: React.ReactNode;
    className?: string;
}

export function Card({ children, className = '' }: CardProps) {
    return (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>
            {children}
        </div>
    );
}

export function CardHeader({ children, className = '' }: CardProps) {
    return <div className={`p-4 lg:p-6 border-b border-gray-100 ${className}`}>{children}</div>;
}

export function CardBody({ children, className = '' }: CardProps) {
    return <div className={`p-4 lg:p-6 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: CardProps) {
    return (
        <div className={`p-4 lg:p-6 border-t border-gray-100 bg-gray-50/50 ${className}`}>
            {children}
        </div>
    );
}

export default Card;
