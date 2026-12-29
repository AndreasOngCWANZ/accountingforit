// November part 3, scene n09b: books (Sketchnote): the sum, the bank on 30 November, when to lease and when to buy, and June's choice. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: "s1",
  blocks: [
    {"q": "s1", "a": "s1", "bars": [["Buy it", 10000, "$10,000.00", ["s1", 1], 1], ["Lease it, then keep it", 10774.44, "$10,774.44", ["s1", 2], 1], ["The difference", 774.44, "$774.44", ["s1", "Leasing"], 0]], "max": 10774.44, "title": "WHICH COSTS LESS?", "title_at": ["s1", 0], "last": ["Before GST. Fuel and insurance cost the same either way.", {"end": "s1"}]},
    {"q": "t1", "a": "t1", "table": true, "title": "THE BANK ON 30 NOVEMBER", "title_at": ["t1", 0], "cols": ["Buy", "Lease"], "cx": [1130, 1620], "rh": 110, "fs": 42, "dy": 20, "rows": [["Before we pay for the car", ["41,908.75", ["t1", 1]], ["41,908.75", ["t1", 1]], "", ["t1", 1]], ["Paid for the car, with GST", ["(11,000.00)", ["t1", "Buy"]], ["(191.72)", ["t1", "Lease"]], "", ["t1", "Buy"]], ["Left in the bank", ["30,908.75", ["t1", "thirty"]], ["41,717.03", ["t1", "forty"]], "", ["t1", "thirty"], "b"]], "last": ["$10,808.28 more in the bank", {"end": "t1"}]},
    {"q": "r1", "a": "r1", "lists": [["LEASE WHEN", 60, ["r1", 0], [["you need the cash elsewhere", ["r1", 1]], ["you need it for a short time", ["r1", 2]], ["you like to swap for a new one", ["r1", 3]]]], ["BUY WHEN", 940, ["r1", 4], [["you have spare cash", ["r1", 5]], ["you will keep it for years", ["r1", 6]], ["you want the lowest total cost", ["r1", 7]]]]], "title": "LEASE OR BUY?", "title_at": ["r1", 0]},
  ],
  recap: {"id": "e1", "title": "JUNE'S CHOICE", "rows": [["Lowest total cost", "buy", ["e1", "buy"]], ["Cash kept close", "$10,000", ["e1", "ten"]], ["What that costs, over three years", "$774.44", ["e1", "Seven"], true]], "last": ["She pays for time.", ["e1", "sleep"]]},
};
document.write('<script src="quiz.js"><\/script>');
