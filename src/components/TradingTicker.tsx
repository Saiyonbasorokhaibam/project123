import { useEffect, useRef } from 'react';

const TradingTicker = () => {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (container.current && !container.current.querySelector('script')) {
            const script = document.createElement("script");
            script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
            script.type = "text/javascript";
            script.async = true;
            script.innerHTML = JSON.stringify({
                "symbols": [
                    {
                        "proName": "FOREXCOM:SPX500",
                        "title": "S&P 500"
                    },
                    {
                        "proName": "FOREXCOM:NSXUSD",
                        "title": "US 100"
                    },
                    {
                        "proName": "FX_IDC:EURUSD",
                        "title": "EUR/USD"
                    },
                    {
                        "proName": "BITSTAMP:BTCUSD",
                        "title": "Bitcoin"
                    },
                    {
                        "proName": "BITSTAMP:ETHUSD",
                        "title": "Ethereum"
                    },
                    {
                        "description": "GOLD",
                        "proName": "OANDA:XAUUSD"
                    },
                    {
                        "description": "NAS100",
                        "proName": "FX:NAS100"
                    },
                    {
                        "description": "US30",
                        "proName": "FX:US30"
                    },
                    {
                        "description": "GBPUSD",
                        "proName": "FX:GBPUSD"
                    }
                ],
                "showSymbolLogo": true,
                "colorTheme": "dark",
                "isTransparent": false,
                "displayMode": "adaptive",
                "locale": "en"
            });
            container.current.appendChild(script);
        }
    }, []);

    return (
        <div className="tradingview-widget-container" ref={container}>
            <div className="tradingview-widget-container__widget"></div>
        </div>
    );
};

export default TradingTicker;
