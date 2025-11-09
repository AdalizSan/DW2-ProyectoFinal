import { useEffect } from "react";

export type BalloonType = {
    color: string;
    top: number;
    left: number;
    id: number;
    size: number;
};

interface BalloonProps extends BalloonType {
    deleteBalloon: (id: number, popped?: boolean) => void;
}

export const Balloon = ({
    color,
    top,
    left,
    id,
    size,
    deleteBalloon,
}: BalloonProps) => {
    useEffect(() => {
        const timeout = setTimeout(() => {
        deleteBalloon(id);
        }, 2000);
        return () => clearTimeout(timeout);
    }, [id, deleteBalloon]);

    return (
        <div
        className="balloon"
        style={{
            top: `${top}%`,
            left: `${left}%`,
            width: `${size}px`,
            height: `${size * 1.2}px`,
            backgroundColor: color,
        }}
        onClick={() => deleteBalloon(id, true)}
    ></div>
    );
};