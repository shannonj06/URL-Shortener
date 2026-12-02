import { useEffect, useRef } from 'react';

const SIZE = 16;
const INK = '228, 248, 240';
const DIGITS = ['#2FBF9B', '#3FA0F0', '#6ED6B0', '#7DB8FF'];

function BinaryRain(){
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let width = 0, height = 0, drops = [], speeds = [], frame = 0, last = 0;

        function resize(){
            const dpr = window.devicePixelRatio || 1;
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.fillStyle = `rgb(${INK})`;
            ctx.fillRect(0, 0, width, height);

            const cols = Math.ceil(width / SIZE);
            drops = Array.from({length: cols}, () => Math.random() * (height / SIZE));
            speeds = Array.from({length: cols}, () => 0.35 + Math.random() * 0.75);
        }

        function step(){
            ctx.fillStyle = `rgba(${INK}, 0.12)`;
            ctx.fillRect(0, 0, width, height);
            ctx.font = `${SIZE}px "JetBrains Mono", monospace`;
            ctx.textBaseline = 'top';

            for(let i = 0; i < drops.length; i++){
                const y = Math.floor(drops[i]) * SIZE;
                ctx.fillStyle = DIGITS[Math.floor(Math.random() * DIGITS.length)];
                ctx.fillText(Math.random() < 0.5 ? '0' : '1', i * SIZE, y);
                drops[i] += speeds[i];
                if(y > height && Math.random() > 0.97){
                    drops[i] = 0;
                }
            }
        }

        function loop(time){
            frame = requestAnimationFrame(loop);
            if(time - last < 55) return;
            last = time;
            step();
        }

        resize();
        if(reduceMotion){
            for(let i = 0; i < 90; i++) step();
        }
        else{
            frame = requestAnimationFrame(loop);
        }

        window.addEventListener('resize', resize);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return <canvas ref={ref} className="rain" aria-hidden="true" />;
}

export default BinaryRain;
