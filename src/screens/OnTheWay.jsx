import { useEffect, useRef, useState } from "react";
import { addressOf, clock } from "../data/delivery";
import { naira } from "../data/prices";
import { minutesLeft, ridden, rider } from "../data/rider";
import { createMap, findRoute, shop } from "../map/map";
import GiftCard from "../components/GiftCard";
import back from '../assets/back.svg'
import "./OnTheWay.css";

const stages = ["Made", "Picked up", "On the way", "Here"];

export default function OnTheWay({  order, bag, onBack, onDone } ) {
  const canvas = useRef(null);
  const map = useRef(null);
  const [now, setNow] = useState(() => Date.now());
  const [hasLookedAway, setHasLookedAway] = useState(false);

  const { place } = order;
  const part = ridden(order, now);
  const minutes = minutesLeft(order, now);
  const isHere = part === 1;

  let stage = 2;
  if (part < 0.04) stage = 1;
  if (isHere) stage = 3;

  let title = `${minutes} min`;
  if (part > 0.85) title = "Almost there";
  if (isHere) title = `${rider.name} is outside`;

  // The map draws the rider on every frame, straight from the clock
  useEffect(() => {
    const newMap = createMap(canvas.current, {
      onTouch: () => setHasLookedAway(true),
    });
    map.current = newMap;
    newMap.show({ home: place, route: findRoute(place).path });
    newMap.fit([shop, place], 0);

    let timer;
    function move() {
      newMap.ride(ridden(order, Date.now()));
      timer = requestAnimationFrame(move);
    }
    move();

    // Show the whole trip first, then go down to the rider
    const zoom = setTimeout(() => newMap.follow(), 1800);
    return () => {
      cancelAnimationFrame(timer);
      clearTimeout(zoom);
      newMap.stop();
    };
  }, [order, place]);

  // The words only need to change a few times a second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  function followAgain() {
    setHasLookedAway(false);
    map.current.follow();
  }

  return (
    <main className="on-the-way">
      <div className="map">
        <canvas ref={canvas} />
        <div className="map-top">
          <button className="round-button" onClick={onBack}>
            <img src={back} alt="Back to menu" />
          </button>
        </div>
        {hasLookedAway && !isHere && (
          <button className="follow" onClick={followAgain}>
            Follow {rider.name}
          </button>
        )}
        <a
          className="credit"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap
        </a>
      </div>

      <div className="sheet">
        <div className="row arriving" role="status">
          <div>
            <h1>{title}</h1>
            <p className="quiet">
              {isHere
                ? `Give ${rider.name} the code and enjoy it.`
                : `To ${addressOf(place)}, about ${clock(minutes, now)}`}
            </p>
          </div>
          <p className="code">
            <span>Your code</span>
            <strong>{order.code}</strong>
          </p>
        </div>

        <ol className="stages">
          {stages.map((name, index) => (
            <li key={name} aria-current={index === stage ? "step" : undefined}>
              {/* The third bar fills up as the rider gets closer */}
              <span>
                <i
                  style={{
                    width:
                      index < stage || isHere
                        ? "100%"
                        : index === stage
                          ? `${part * 100}%`
                          : 0,
                  }}
                />
              </span>
              {name}
            </li>
          ))}
        </ol>

        <div className="rider">
          <img src={rider.image} alt="" />
          <div>
            <strong>{rider.name}</strong>
            <p className="quiet">
              {rider.bike} <span>{rider.plate}</span>
            </p>
          </div>
          <a className="call" href={`tel:${rider.phone}`}>
            Call {rider.name}
          </a>
        </div>
        {order.method === "Cash" && (
          <p className="cash">Have {naira(order.total)} ready in cash</p>
        )}

        {/* What they asked for before the rider left */}
        <p className="told">
          <span>{rider.name} has your note</span>
          {[place.handover, place.nearby].filter(Boolean).join(". ")}
        </p>

        {isHere && (
          <button className="main-button" onClick={onDone}>
            I’ve got it
          </button>
        )}

        {bag.map(
          (item) =>
            item.gift && <GiftCard key={item.id} item={item} order={order} />,
        )}
      </div>
    </main>
  );
}
