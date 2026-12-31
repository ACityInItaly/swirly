import { hasText, isSafe } from "../data/allergens";
import { listIngredients } from "../data/options";
import { pastries } from "../data/pastries";
import { bagTotal, itemPrice, naira } from "../data/prices";
import BagItem from "../components/BagItem";
import back from "../assets/back.svg";
import "./Bag.css";

// The parts of a drink that aren't safe. A gift goes by what the other person can't have.
function unsafeParts({ choices, gift }, avoid) {
  const { milk, syrup, topping } = choices;
  const parts = [milk, syrup, ...topping, gift?.pastry]
  return parts.filter((part) => !isSafe(part, gift ? gift.avoid : avoid));
}

function describe({ drink, choices, gift }) {
  const words = `${choices.size}, ${listIngredients(drink, choices)}`;
  return gift?.pastry ? `${drink.name} and ${gift.pastry.toLowerCase()}. ${words}` : words;
}

export default function Bag({
  bag,
  avoid,
  pastryCount,
  changeDrink,
  changePastry,
  onBack,
  onOrder,
}) {
  const { total, discount, count } = bagTotal(bag, pastryCount);
  const chosenPastries = pastries.filter(
    (pastry) => pastryCount[pastry.name] > 0,
  );
  const suggestion = pastries.find((pastry) => isSafe(pastry.name, avoid));

  // Only happens if they add an allergy after filling the bag
  const isUnsafe =
    bag.some((item) => unsafeParts(item, avoid).length > 0) ||
    chosenPastries.some((pastry) => !isSafe(pastry.name, avoid));

  return (
    <main className="bag">
      <header>
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <h1>Your bag</h1>
      </header>

      {count === 0 && (
        <p className="quiet">
          Nothing in here yet. Pick something from the menu.
        </p>
      )}

      {bag.map((item) => (
        <BagItem
          key={item.id}
          drink={item.drink}
          choices={item.choices}
          product={
            item.gift
              ? { ...item.drink, name: `Gift for ${item.gift.to}` }
              : item.drink
          }
          note={describe(item)}
          warning={unsafeParts(item, avoid)
            .map((part) => `${part} ${hasText(part) || "isn’t safe for you"}`)
            .join(". ")}
          price={itemPrice(item)}
          quantity={item.quantity}
          onChange={(amount) => changeDrink(item.id, amount)}
        />
      ))}

      {chosenPastries.map((pastry) => (
        <BagItem
          key={pastry.name}
          product={pastry}
          warning={
            isSafe(pastry.name, avoid) ? "" : `This ${hasText(pastry.name)}`
          }
          price={pastry.price}
          quantity={pastryCount[pastry.name]}
          onChange={(amount) => changePastry(pastry.name, amount)}
        />
      ))}

      {count > 0 && (
        <button className="add-more" onClick={onBack}>
          <span aria-hidden="true">+</span>
          Add something else
        </button>
      )}

      {suggestion && bag.length > 0 && discount === 0 && (
        <div className="pastry">
          <img src={suggestion.image} alt="" />
          <div>
            <strong>{suggestion.name}</strong>
            <p>{naira(suggestion.price)}, 20% off a brew</p>
          </div>
          <button onClick={() => changePastry(suggestion.name, 1)}>Add</button>
        </div>
      )}

      <div className="bottom-bar">
        {count === 0 ? (
          <button className="main-button" onClick={onBack}>
            See the menu
          </button>
        ) : (
          <>
            {discount > 0 && (
              <p className="discount row">
                <span>Pastry deal, 20% off one brew</span>
                <span>−{naira(discount)}</span>
              </p>
            )}
            <p className="total row">
              <span>Total</span>
              <strong>{naira(total)}</strong>
            </p>
            <button
              className="main-button"
              onClick={onOrder}
              disabled={count === 0 || isUnsafe}
            >
              {isUnsafe ? "Remove what you can’t have" : "Checkout"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
