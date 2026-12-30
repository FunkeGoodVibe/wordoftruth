/** Card interest follows a named, completed check-in and a revealed card. */
export const canExpressCardInterest = (name: string, feelingSaved: boolean, feeling: string, cardRevealed: boolean) =>
  Boolean(name.trim() && feelingSaved && feeling.trim() && cardRevealed);