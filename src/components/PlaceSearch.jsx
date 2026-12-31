import { useState } from "react";
import { searchPlaces } from "../map/map";

// What to show before they type anything
const popular = ["Unilag", "Yabatech", "Surulere", "Akoka", "Ebute Metta"];

export default function PlaceSearch({ onPick, onFindMe }) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");

  const results = text.trim()
    ? searchPlaces(text)
    : popular.map((name) => searchPlaces(name)[0]).filter(Boolean);

  function close() {
    setIsOpen(false);
    setText("");
  }

  return (
    <div className="search">
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        onFocus={() => setIsOpen(true)}
        placeholder="Search a street or area"
        aria-label="Search a street or area"
      />
      {isOpen && (
        <>
          {/* Tapping anywhere else closes it */}
          <button
            className="search-shade"
            onClick={close}
            aria-label="Close search"
          />
          <ul className="results">
            <li>
              <button
                onClick={() => {
                  close();
                  onFindMe();
                }}
              >
                <strong className="find-me">Use my location</strong>
              </button>
            </li>
            {results.map((place) => (
              <li key={place.name + place.area}>
                <button
                  onClick={() => {
                    close();
                    onPick({ x: place.x, y: place.y, name: place.name });
                  }}
                >
                  <strong>{place.name}</strong>
                  <span className="quiet">{place.area}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && (
              <li className="quiet">
                We can't find that near Yaba, so it may be too far for delivery. If it’s close, search
                for the area and move the pin. If not, you can still pick up.
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}
