/**
 * Guides & articles — migrated from the legacy blog (main: app/components/blog/post1–10.tsx).
 * Copy is preserved from the originals (written 2022); headings converted to sentence case
 * and obvious typos fixed. Figures reflect IRS rules at the time each post was written.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string };

export type Category = "Resolving tax debt" | "Your rights with the IRS" | "Deductions & income";

export const CATEGORIES: Category[] = ["Resolving tax debt", "Your rights with the IRS", "Deductions & income"];

export interface Post {
  slug: string;
  title: string;
  /** ISO date of original publication */
  date: string;
  /** minutes */
  readingTime: number;
  category: Category;
  author: string;
  excerpt: string;
  /** opening paragraph, shown larger */
  lead: string;
  body: Block[];
  /** legacy /blog/post/:id */
  legacyId: number;
  /** typographic cover: a figure or phrase pulled from the article */
  cover: { big: string; caption: string };
}

export const posts: Post[] = [
  {
    "slug": "inflation-and-your-tax-debt",
    "title": "How inflation lowers your taxes — and raises the cost of your tax debt",
    "date": "2022-10-22",
    "readingTime": 3,
    "category": "Resolving tax debt",
    "author": "Alan Mendelson",
    "excerpt": "Inflation is the hot subject now. It’s not only impacting your credit cards and bank accounts and your groceries and your gasoline, but it’s also impacting your taxes.",
    "lead": "Inflation is the hot subject now. It’s not only impacting your credit cards and bank accounts and your groceries and your gasoline, but it’s also impacting your taxes.",
    "body": [
      {
        "type": "p",
        "text": "For many taxpayers, the impact of inflation is actually helping lower their taxes, but for some taxpayers it is making the task of paying down their tax debt harder."
      },
      {
        "type": "h2",
        "text": "How inflation lowers your taxes"
      },
      {
        "type": "p",
        "text": "Let’s start this report by looking at how inflation lowers your taxes. Under the tax law, many of your deductions are indexed to inflation which means as inflation increases the value of their deductions can also increase."
      },
      {
        "type": "p",
        "text": "The IRS recently announced that the limits on contributions to many retirement accounts were increased. As a result of these higher contribution limits, the deductions for certain IRA and retirement plan contributions will be going up in 2023."
      },
      {
        "type": "p",
        "text": "The IRS also recently announced that the standard deductions for taxpayers who don’t itemize their deductions have also been increased and that means more of their income will be tax free starting in 2023."
      },
      {
        "type": "p",
        "text": "If the IRS is exceptionally slow in sending you a refund, you are entitled to collect interest that will be added to your refund amount. Currently the IRS is paying a 6% interest rate on overpayments — which is the money it can’t refund because of a processing logjam."
      },
      {
        "type": "h2",
        "text": "How inflation raises your taxes"
      },
      {
        "type": "p",
        "text": "But let’s not forget that inflation also works against you when you are dealing with the IRS. When you owe money to the IRS, the IRS adds interest as well as penalties to your unpaid tax debt. Those interest charges go up and down depending on other interest rates in the economy. And with the Federal Reserve raising interest rates, the interest rates charged by the IRS on tax debt have been going up too."
      },
      {
        "type": "p",
        "text": "Currently the IRS is charging a 6% interest rate on underpayments."
      },
      {
        "type": "p",
        "text": "You can also make the argument that inflation and higher interest rates are raising costs for government, so that means the government needs more money from tax revenue to pay for its operations. So yes, inflation and higher rates make the IRS hungrier for tax revenue."
      },
      {
        "type": "h2",
        "text": "Inflation and the IRS Fresh Start Initiative"
      },
      {
        "type": "p",
        "text": "Because of inflation and higher interest rates you should pay down and pay off your IRS tax debt as soon as possible. If you need help, the IRS offers payment plans — but they contain interest charges — and the IRS also offers the Fresh Start Initiative and the Offer in Compromise Program which might have lower interest or no interest at all."
      },
      {
        "type": "h2",
        "text": "The IRS Fresh Start Initiative and Offer in Compromise programs have individual settings"
      },
      {
        "type": "p",
        "text": "Both the IRS Fresh Start Initiative and the IRS Offer in Compromise Program have individual settings for each taxpayer who is enrolled in these programs. It’s not a “one size fits all” deal. This is why it is important that you talk with a tax professional about these programs and why using a tax professional might help you get the best possible IRS Fresh Start or Offer in Compromise solution."
      },
      {
        "type": "p",
        "text": "In the meantime, understand that the tax debt meter on your account is running at the IRS and your tax debt is growing. Inflation and higher interest rates are making it more expensive for you to pay off your tax debt every day that you put off starting the IRS Offer in Compromise or Fresh Start programs."
      },
      {
        "type": "h2",
        "text": "Talk to a tax professional now and don’t delay"
      },
      {
        "type": "p",
        "text": "Because the interest rate meter is running and it’s not stopping you need to talk to a tax professional now and this is something you shouldn’t delay. Time is really money when the interest rate meter is running."
      },
      {
        "type": "p",
        "text": "Call your tax professional now and ask them if you can qualify for the IRS Fresh Start and the Offer in Compromise Programs. We offer a free consultation with one of our tax resolution experts about the IRS Fresh Start and the Offer in Compromise. And if you don’t qualify our tax resolution experts can discuss other ways to pay down your debt and to save you money."
      },
      {
        "type": "h2",
        "text": "But the IRS isn’t bothering me?"
      },
      {
        "type": "p",
        "text": "When I talk to taxpayers about their overdue tax debt, the taxpayers sometimes say to me that they don’t care because the IRS isn’t bothering them for any money. Well, that doesn’t mean you’re not being charged interest and penalties. In fact, I can promise you that you are being charged interest and penalties on your tax debt even if the IRS is not bothering you for money."
      }
    ],
    "legacyId": 1,
    "cover": {
      "big": "6%",
      "caption": "IRS interest on unpaid tax at the time of writing"
    }
  },
  {
    "slug": "is-storm-damage-tax-deductible",
    "title": "Is your storm damage tax deductible? It depends",
    "date": "2022-09-30",
    "readingTime": 4,
    "category": "Deductions & income",
    "author": "Alan Mendelson",
    "excerpt": "Is your storm damage tax deductible? It depends on how much damage you had, how much coverage you had from insurance, and more.",
    "lead": "Is your storm damage tax deductible? It depends on how much damage you had, how much coverage you had from insurance, and more.",
    "body": [
      {
        "type": "h2",
        "text": "The federal disaster declaration is something new"
      },
      {
        "type": "p",
        "text": "The tax law changed a few years ago. In order for storm damage to be tax deductible you must be in a federally declared disaster area. This rule is supposed to stay in effect until 2025. It might be extended or it’s possible that Congress might change the law sometime in the future. But right now, if you’re not in a federal disaster area your storm losses are not tax deductible."
      },
      {
        "type": "p",
        "text": "What’s difficult to realize is that the same storm might create a federal disaster in one state, but not in another state. Meanwhile, the state without the federal disaster declaration might have flooding and severe damage and those losses will not be tax deductible."
      },
      {
        "type": "h2",
        "text": "The IRS check list for storm deductions"
      },
      {
        "type": "p",
        "text": "The IRS says that for storm losses to be tax deductible you must live in a federally declared disaster area. And if you are in the federal disaster area you experienced a loss of personal property such as furniture, your car, your home. You will need a list of that property that was damaged or lost — and the best list to have is an inventory of your property."
      },
      {
        "type": "h2",
        "text": "Creating an inventory"
      },
      {
        "type": "p",
        "text": "After a major disaster such as what Hurricane Ian caused to parts of Florida, you can see why a home inventory is needed. When a home is wiped away by storm surge or high winds it can be impossible to remember everything you had. You can create an inventory by taking photos with your cell phone, or creating lists of your possessions by going room to room. Don’t keep the inventory at home — put it in a bank safe deposit box or send it to a trusted friend or relative in another state where it might survive even if your home doesn’t."
      },
      {
        "type": "h2",
        "text": "Know the fair market value"
      },
      {
        "type": "p",
        "text": "Part of the process of knowing if you have tax deductible losses and filing a claim with your insurance, is knowing the fair market value of your property. It helps if you kept receipts of major items such as appliances and furniture and electronics."
      },
      {
        "type": "h2",
        "text": "Know your costs to make repairs and clean up"
      },
      {
        "type": "p",
        "text": "You’ll also need to know what the costs are for cleaning up and repairing the damage. You’ll need this information for your insurance claim and for any tax deduction you might claim."
      },
      {
        "type": "h2",
        "text": "Insurance comes first, then the IRS deduction"
      },
      {
        "type": "p",
        "text": "Before you can claim an IRS tax deduction for your storm loss, you’ll have to deal with your insurance company first. If the insurance company covers your losses, you have nothing to deduct on your taxes."
      },
      {
        "type": "h2",
        "text": "Standard deduction or itemized deduction"
      },
      {
        "type": "p",
        "text": "If there is a loss that is not covered by insurance, then you have to determine if the loss is more than the value of your standard deduction when you file your taxes. If the losses exceed the value of your standard deduction, you will have to itemize your deductions to use the losses from the storm."
      },
      {
        "type": "p",
        "text": "But this is very important. You might be able to deduct losses when using the standard deduction and without itemizing. Here’s what the IRS says:"
      },
      {
        "type": "quote",
        "text": "“In certain federally declared disasters the law allows for a casualty loss to be taken without having to exceed your standard deduction. In this situation, the net casualty loss can be added to your standard deduction.”"
      },
      {
        "type": "p",
        "text": "This is why you should consult with a tax professional and be sure you are up to date with what federal disaster orders were issued."
      },
      {
        "type": "h2",
        "text": "Are your losses in excess of 10% of your adjusted gross income?"
      },
      {
        "type": "p",
        "text": "There is another condition that must be met in most cases: are your storm losses in excess of 10% of your adjusted gross income? Again, consult with your tax professional because this condition might also change depending on the disaster and the political climate."
      },
      {
        "type": "h2",
        "text": "There are other forms of government help"
      },
      {
        "type": "p",
        "text": "Don’t forget there may be other forms of government help if you are a storm victim, and even if you are not in a federal disaster area. Follow the news. Watch for announcements. Ask questions."
      },
      {
        "type": "h2",
        "text": "Get a free consultation about your tax issues"
      },
      {
        "type": "p",
        "text": "Remember that we offer a free telephone consultation about your tax issues including questions about your tax debt, missing tax refunds, filing overdue returns, and tax deductions for storm damage. Storm damage might add to your tax debt and financial problems in which case the IRS Fresh Start and the IRS Offer in Compromise Programs might be able to help you. Our free consultation will help you know if you qualify for the IRS Fresh Start Program and the IRS Offer in Compromise Program. If you don’t qualify, there are other programs including payment plans that you could use to resolve your tax debt. We’ll give you information at no charge about how to use these various self-help programs."
      }
    ],
    "legacyId": 3,
    "cover": {
      "big": "10%",
      "caption": "of adjusted gross income — the usual loss threshold"
    }
  },
  {
    "slug": "irs-time-limits",
    "title": "IRS time limits that can help you — and others that hurt you",
    "date": "2022-09-21",
    "readingTime": 3,
    "category": "Your rights with the IRS",
    "author": "Alan Mendelson",
    "excerpt": "No one enjoys dealing with the IRS over audits or even criminal investigations. But the IRS has some time limits that it must follow.",
    "lead": "No one enjoys dealing with the IRS over audits or even criminal investigations. But the IRS has some time limits that it must follow.",
    "body": [
      {
        "type": "p",
        "text": "These time limits might help you or your tax specialist or your attorney. So here are some specific rights you have when dealing with the IRS. These rights have time limits for the IRS to act, but as you’ll see there are exceptions that can stop the clock for the IRS and let their actions continue."
      },
      {
        "type": "h2",
        "text": "The three year limit"
      },
      {
        "type": "p",
        "text": "The IRS generally has three years from the date that you file your tax return to assess any additional tax for that tax year. But there are some limited exceptions to this three year rule. One of the exceptions is that you failed to file, or you filed a fraudulent return. In those cases, the IRS has an unlimited amount of time to assess tax for that year. So if your return is not fraudulent and you filed, the three year clock is ticking — and that’s good for you. But if there is evidence of fraud, or if you failed to file a tax return, the IRS can keep looking and adding to your tax bill."
      },
      {
        "type": "h2",
        "text": "The ten year limit"
      },
      {
        "type": "p",
        "text": "There is also a ten-year clock for the IRS. The IRS generally has 10 years from an assessment date to collect any unpaid taxes. This ten year deadline for the IRS cannot be extended except if you entered into an installment agreement or if the IRS obtained a court judgment against you. In reality, that gives the IRS a lot of leeway to collect what you owe, and this is why you need to discuss your options with a tax professional including your options for an Offer in Compromise or using the Fresh Start Initiative."
      },
      {
        "type": "p",
        "text": "There are also circumstances when the 10-year collection deadline may be suspended. These circumstances include when the IRS cannot collect money due to the bankruptcy of the taxpayer, or there’s an ongoing collection “due process proceeding” involving the taxpayer. Again, talk to your tax professional about other options to settle your IRS debt."
      },
      {
        "type": "h2",
        "text": "The limit on audits"
      },
      {
        "type": "p",
        "text": "You also have a right about the number of audits that can be brought against you. Generally a taxpayer will only be subject to one audit per tax year. However, the IRS has the right to reopen an audit for a previous tax year if the IRS finds it necessary. It could be necessary to reopen an audit if the IRS believes you filed a fraudulent claim. If this happens, discuss your options with your tax professional and if needed a tax lawyer."
      },
      {
        "type": "h2",
        "text": "Time limits that work against you"
      },
      {
        "type": "p",
        "text": "There are other time limits that can work against you. For example there’s a time limit for claiming a refund on tax money. This is generally three years from the time a tax return is supposed to be filed. If you don’t file a tax return that calls for your refund the IRS can keep the money. This money can include excess money that was withheld from employers, or money that was withheld by casinos when you won jackpots."
      },
      {
        "type": "h2",
        "text": "Talk to a tax professional"
      },
      {
        "type": "p",
        "text": "It’s always best to ask a tax professional about any tax issues you might have. If you have a question about your taxes you can start with us because we offer a free telephone consultation."
      }
    ],
    "legacyId": 4,
    "cover": {
      "big": "10 yrs",
      "caption": "the IRS generally has to collect after assessment"
    }
  },
  {
    "slug": "you-dont-have-to-face-the-irs-alone",
    "title": "You don’t have to face the IRS alone",
    "date": "2022-09-20",
    "readingTime": 3,
    "category": "Your rights with the IRS",
    "author": "Alan Mendelson",
    "excerpt": "In fact, you may not have to face the IRS at all. What are the greatest fears? Some say public speaking is the greatest fear. Others say proposing marriage is the greatest fear. But all of us say facing the IRS in an audit or when we need help with our tax debt is a fear — and a big one if not the greatest of all fears. Luckily, you don’t have to face the IRS alone. Even in an audit, you don’t have to face the IRS alone. In fact, you don’t have to face the IRS at all because IRS regulations allow you to have someone deal with the IRS on your behalf.",
    "lead": "In fact, you may not have to face the IRS at all.",
    "body": [
      {
        "type": "p",
        "text": "What are the greatest fears? Some say public speaking is the greatest fear. Others say proposing marriage is the greatest fear. But all of us say facing the IRS in an audit or when we need help with our tax debt is a fear — and a big one if not the greatest of all fears. Luckily, you don’t have to face the IRS alone. Even in an audit, you don’t have to face the IRS alone. In fact, you don’t have to face the IRS at all because IRS regulations allow you to have someone deal with the IRS on your behalf."
      },
      {
        "type": "h2",
        "text": "What the IRS says about having a representative"
      },
      {
        "type": "p",
        "text": "The IRS says “taxpayers have the right to retain an authorized representative of their choice to represent them when they are dealing with the IRS.” Yep, there it is straight from the IRS. You can have a representative to do the talking for you."
      },
      {
        "type": "p",
        "text": "If you can’t pay for a representative the IRS says you have the right to seek assistance from a low income taxpayer clinic. This is not a new right. This is one of the fundamental rights that taxpayers have as outlined in the Taxpayer Bill of Rights."
      },
      {
        "type": "h2",
        "text": "A closer look at the right to have a representative"
      },
      {
        "type": "p",
        "text": "Here’s what the IRS says about your right to have a representative:"
      },
      {
        "type": "ul",
        "items": [
          "“Taxpayers have the right to retain an authorized representative of their choice to represent them in their dealings with the IRS.” This is your basic right. You don’t have to do it alone.",
          "“Taxpayers who are heading to an interview with the IRS may select someone to represent them.” Yes, someone else can do the talking for you, and to present your case to the IRS such as for a Fresh Start application or Offer in Compromise application, or Innocent Spouse relief.",
          "“Taxpayers who retain representation don’t have to attend with their representative unless the IRS formally summons them to appear.” This is very important so let’s repeat it. You don’t even have to show up at the IRS unless you have been formally summoned. If you have not been formally summoned, your representative can handle everything.",
          "“In most situations, the IRS must suspend an interview if the taxpayer requests to consult with a representative, such as an attorney, certified public accountant or enrolled agent.” Remember this. Just in case you think you can go it alone, if you have any doubts you can suspend the interview or appointment and tell the IRS representative that you want to consult with a representative.",
          "“Any attorney, CPA, enrolled agent, enrolled actuary or other person permitted to represent a taxpayer before the IRS, who’s not disbarred or suspended from practice before the IRS, may submit a written power of attorney to represent a taxpayer before the IRS.” This makes it clear who your legal representative can be and tells you that you’ll have to give them a “power of attorney” to represent you.",
          "“Taxpayers have the right to seek assistance from an LITC (Low Income Taxpayer Clinic) if they can’t afford representation. They can find a LITC near them by visiting the Low Income Taxpayer Clinics page or by calling the IRS toll-free at 800-829-3676.” You don’t have to be wealthy to have representation."
        ]
      },
      {
        "type": "h2",
        "text": "About the Low Income Taxpayer Clinics"
      },
      {
        "type": "p",
        "text": "LITCs are independent from the IRS and the Taxpayer Advocate Service. These clinics represent individuals whose income is below a certain level and who need to resolve tax problems with the IRS. LITCs can represent taxpayers in audits, appeals and tax collection disputes before the IRS and in court. In addition, LITCs can provide information about taxpayer rights and responsibilities in different languages for individuals who speak English as a second language. Services are offered for free or a small fee."
      },
      {
        "type": "h2",
        "text": "We offer a free consultation"
      },
      {
        "type": "p",
        "text": "We also offer a free telephone consultation, and our free consultation is designed to tell you in 15 minutes or less if you need our services, or if there is other help for you, or if you can fix your tax debt problem yourself. Most taxpayers call us because they want to know more about the IRS Fresh Start Program and the Offer in Compromise Program. In our 15 minute free consultation we can tell you if you could be eligible for the IRS Fresh Start or the Offer in Compromise or the Innocent Spouse Relief. The phone call does not require any advanced planning and we’ll just be asking for general numbers about your finances and your tax debt."
      }
    ],
    "legacyId": 5,
    "cover": {
      "big": "EA · CPA · Attorney",
      "caption": "who can represent you before the IRS"
    }
  },
  {
    "slug": "innocent-spouse-relief",
    "title": "Are you an innocent spouse? It could help resolve your taxes",
    "date": "2022-09-18",
    "readingTime": 3,
    "category": "Your rights with the IRS",
    "author": "Alan Mendelson",
    "excerpt": "One of the worst parts about getting divorced — ranking right up there with custody of the kids and child support — is dealing with money owed to the IRS.",
    "lead": "One of the worst parts about getting divorced — ranking right up there with custody of the kids and child support — is dealing with money owed to the IRS.",
    "body": [
      {
        "type": "p",
        "text": "Let’s face it — a lot of couples split because of money issues and paying taxes is sometimes right at the top of the list of money issues."
      },
      {
        "type": "p",
        "text": "Your tax problems could have been caused by your ex — and if they were — there’s a chance that the IRS will take that into consideration to help you resolve your tax problems."
      },
      {
        "type": "p",
        "text": "Fortunately, for many ex-spouses, the IRS understands that one spouse may be victimized by another when it comes to their tax filing and tax obligations, so the IRS has an “Innocent Spouse Rule” that might help you."
      },
      {
        "type": "p",
        "text": "I know what you’re thinking: if that creep could cheat on me, the creep would cheat on their taxes, too."
      },
      {
        "type": "h2",
        "text": "Your tax obligations when married"
      },
      {
        "type": "p",
        "text": "Under the tax law, when a married couple files a joint return, both spouses are legally responsible for that return including the deductions claimed and the tax money that is owed. When you both sign that joint tax return, you’re both saying “this is our taxes.” Luckily, for “innocent spouses,” the IRS understands that there are situations where one spouse cannot be liable for errors — or false claims — made by the other spouse."
      },
      {
        "type": "h2",
        "text": "All kinds of false claims"
      },
      {
        "type": "p",
        "text": "There are all kinds of false claims that one spouse might make on a joint tax return. There can be false claims about hiding income, and false claims about increasing business deductions. Yes, there are false claims made on taxes so one spouse can keep an extra-marital affair going."
      },
      {
        "type": "h2",
        "text": "How a tax professional helps the innocent spouse"
      },
      {
        "type": "p",
        "text": "A tax professional can present your “innocent spouse case” to the IRS to help you resolve your own tax debt. While the IRS does recognize there are “innocent spouses,” relief is granted to that innocent spouse on a case-by-case basis. This is why you need to consult with a tax professional. The examination by the IRS can be tough, and professional guidance including legal guidance is recommended. The IRS will want to know what the “innocent spouse” knew or didn’t know and why. You don’t want to go through this alone. It can be a tough line of questioning — almost like going through a second divorce. But it can be very worthwhile, especially when one spouse is cheating on business deductions and even on unpaid taxes withheld from employees."
      },
      {
        "type": "h2",
        "text": "Worry about the kids, not your taxes"
      },
      {
        "type": "p",
        "text": "A tax professional and a legal representative can properly represent you, and negotiate if necessary if you are an innocent spouse. With all the worry about the kids and your own future and getting back on your feet, you don’t need the headaches of an additional battle with the IRS for something you had no idea was going on."
      },
      {
        "type": "h2",
        "text": "Innocent spouse rule and the IRS Fresh Start program"
      },
      {
        "type": "p",
        "text": "Using the innocent spouse rule usually is part of using the IRS Fresh Start Program. Yes, you can try this on your own by talking to the IRS directly, but do you really want to? We offer a free consultation with a tax resolution specialist who can discuss with you the innocent spouse rule as well as the IRS Fresh Start Program and the IRS Offer in Compromise Program. It all starts with a free telephone consultation."
      }
    ],
    "legacyId": 6,
    "cover": {
      "big": "Joint return",
      "caption": "both spouses are responsible — with exceptions"
    }
  },
  {
    "slug": "tipping-and-the-irs",
    "title": "Tipping and the IRS",
    "date": "2022-09-16",
    "readingTime": 3,
    "category": "Deductions & income",
    "author": "Alan Mendelson",
    "excerpt": "Yes, the IRS has its hand in the tip jar. As the old joke goes, tipping is not a city in China. And not only does the IRS have its hand in the tipping jar, but the IRS is serious about getting its share of income from tips and gratuities even if the tips aren’t in cash.",
    "lead": "Yes, the IRS has its hand in the tip jar.",
    "body": [
      {
        "type": "p",
        "text": "As the old joke goes, tipping is not a city in China. And not only does the IRS have its hand in the tipping jar, but the IRS is serious about getting its share of income from tips and gratuities even if the tips aren’t in cash."
      },
      {
        "type": "p",
        "text": "If you have a job where tips are part of your income or even much of your income it’s no surprise that tip income from jobs is taxable. We all know that workers such as waiters and waitresses and valets and casino dealers and hotel room cleaners pay taxes on their tip income. But what might surprise us is all the details that the IRS has about tips and how they are supposed to be reported and taxed."
      },
      {
        "type": "h2",
        "text": "The IRS rules on tips and tipping"
      },
      {
        "type": "p",
        "text": "Here are some of those surprising details on tips and tipping from the IRS. First of all, the IRS says all tips that workers receive must be reported in their gross income. This tip income includes:"
      },
      {
        "type": "ul",
        "items": [
          "Tips directly from customers.",
          "Tips added using credit, debit, or gift cards.",
          "Tips from a tip-splitting arrangement with other employees."
        ]
      },
      {
        "type": "h2",
        "text": "Your tip money may be split with many"
      },
      {
        "type": "p",
        "text": "In case you don’t know, when you tip a cocktail waitress that waitress may have to split the tip with a bartender. The waiter or waitress serving your food may be sharing the tip with a busboy or cleaner or kitchen workers. When you tip your hairstylist the stylist might be sharing the tip with others in the hair salon. And when you tip a casino dealer, that dealer may have to split that tip with other dealers and with other casino employees including chip runners and other employees who normally aren’t tipped. Car valets may share their tips with other valets."
      },
      {
        "type": "h2",
        "text": "What about non-cash tips?"
      },
      {
        "type": "p",
        "text": "The IRS says even non-cash tips are taxable. The value of non-cash tips, such as tickets, passes or other items of value is also income and subject to tax."
      },
      {
        "type": "h2",
        "text": "What to do when you receive a tip"
      },
      {
        "type": "p",
        "text": "The IRS says if you get tips on your job there are three things to follow to correctly report tip income:"
      },
      {
        "type": "ul",
        "items": [
          "Keep a daily tip record.",
          "Report tips to the employer.",
          "Report all tips on your income tax return."
        ]
      },
      {
        "type": "h2",
        "text": "IRS rules for employers"
      },
      {
        "type": "p",
        "text": "The IRS also has rules for employers. The IRS says if an employee receives $20 or more in any month, the employee must report their tips for that month to their employer by the 10th day of the next month. The employer must withhold federal income, Social Security, and Medicare taxes on the reported tips."
      },
      {
        "type": "h2",
        "text": "Yes, the IRS has its hand in the tip jar"
      },
      {
        "type": "p",
        "text": "Putting spare change from your latte, or leaving 18% as a gratuity on your dinner may not seem significant to you, but think about all these rules the next time you tip. Not only is the tip taxed but the employee might be sharing that tip with others and might be only left with a fraction of that spare change or that 18%."
      },
      {
        "type": "h2",
        "text": "Think about your tax debt and what help you need"
      },
      {
        "type": "p",
        "text": "Here’s a tip that you don’t report to the IRS. If you have tax debt and need help to pay your tax debt, you might want to consider the IRS Fresh Start Program and the IRS Offer in Compromise Program, among other options. We offer a free telephone consultation to discuss these options with you."
      }
    ],
    "legacyId": 7,
    "cover": {
      "big": "$20",
      "caption": "a month in tips — the reporting threshold"
    }
  },
  {
    "slug": "offer-in-compromise-on-your-own",
    "title": "Can you get an IRS Fresh Start or Offer in Compromise on your own?",
    "date": "2022-09-15",
    "readingTime": 3,
    "category": "Resolving tax debt",
    "author": "Alan Mendelson",
    "excerpt": "If you ask the IRS they’ll tell you that you can file a request for an Offer in Compromise, which is part of the IRS Fresh Start Program, on your own and you don’t need to pay any professional for help.",
    "lead": "If you ask the IRS they’ll tell you that you can file a request for an Offer in Compromise, which is part of the IRS Fresh Start Program, on your own and you don’t need to pay any professional for help.",
    "body": [
      {
        "type": "p",
        "text": "The IRS says this right on its website."
      },
      {
        "type": "p",
        "text": "The IRS will also warn you that there are unscrupulous people who will call themselves “tax pros” and they will make unrealistic promises about an Offer in Compromise and The IRS Fresh Start Program just to grab your money."
      },
      {
        "type": "h2",
        "text": "We’d like to take a few minutes to discuss this"
      },
      {
        "type": "p",
        "text": "First of all, our organization has true seasoned tax professionals including attorneys, IRS Enrolled Agents, and accountants and tax resolution specialists who deal with taxpayers and their cases with the IRS as regular, full-time professionals. We are not here to cheat you, and we’re really here to help. We have a solid reputation built up over the years and we’re not going to blow it now."
      },
      {
        "type": "p",
        "text": "And you don’t want to blow your chance for an Offer in Compromise, and the IRS Fresh Start Program, so do you really want to deal with the IRS on your own?"
      },
      {
        "type": "p",
        "text": "Just look at what the IRS says are the three reasons it uses to grant an Offer in Compromise and ask yourself can you prove this information to the IRS without help?"
      },
      {
        "type": "p",
        "text": "Here are the three reasons that the IRS will grant an Offer in Compromise as stated by the IRS:"
      },
      {
        "type": "ul",
        "items": [
          "First, the IRS can accept a compromise if there is doubt as to liability. A compromise meets this criterion only when there’s a genuine dispute as to the existence or amount of the correct tax debt under the law.",
          "Second, the IRS can accept a compromise if there is doubt that the amount owed is fully collectible. Doubt as to collectibility exists in any case where the taxpayer’s assets and income are less than the full amount of the tax liability.",
          "Third, the IRS can accept a compromise based on effective tax administration. An offer may be accepted based on effective tax administration when there is no doubt that the tax is legally owed and that the full amount owed can be collected, but requiring payment in full would either create an economic hardship or would be unfair and inequitable because of exceptional circumstances."
        ]
      },
      {
        "type": "p",
        "text": "Now you know what the IRS says. Do you understand it? You might have to read and then read those three conditions again and again before you fully understand them. And if you do fully understand them can you adequately present your case so the IRS will accept your Offer in Compromise request?"
      },
      {
        "type": "h2",
        "text": "Let’s go over the three points again"
      },
      {
        "type": "p",
        "text": "Can you argue a doubt of tax liability? Can you argue a doubt that you can pay? Can you argue what’s unfair and inequitable?"
      },
      {
        "type": "p",
        "text": "Now you’ll see why our professional help is vital. We know what conditions the IRS wants met. We know how to state your case. And most importantly, we know who is really eligible for the IRS Fresh Start Program including the Offer in Compromise Program and we can tell you if you’re eligible or not so you don’t waste your time or your money. And if you are not eligible for the Offer in Compromise and the IRS Fresh Start Program, we can help you with other ways to resolve your IRS tax debt."
      }
    ],
    "legacyId": 8,
    "cover": {
      "big": "3 grounds",
      "caption": "the IRS uses to accept an offer"
    }
  },
  {
    "slug": "whats-not-deductible-when-you-buy-a-home",
    "title": "What’s not tax deductible when you buy a home",
    "date": "2022-09-09",
    "readingTime": 2,
    "category": "Deductions & income",
    "author": "Alan Mendelson",
    "excerpt": "This is a tough time for the real estate market and it’s a tough time for Realtors. One of the great sales pitches to home buyers is that Uncle Sam will subsidize your home purchase with certain expenses being tax deductible. But be careful.",
    "lead": "This is a tough time for the real estate market and it’s a tough time for Realtors. One of the great sales pitches to home buyers is that Uncle Sam will subsidize your home purchase with certain expenses being tax deductible. But be careful.",
    "body": [
      {
        "type": "p",
        "text": "...because a lot of what you spend to have your own home is not tax deductible. Here are some points you need to remember."
      },
      {
        "type": "h2",
        "text": "First, what is a house?"
      },
      {
        "type": "p",
        "text": "First, understand what the IRS considers to be a home that offers some tax deductible expenses. The IRS says a home can be an actual free-standing house, or a condominium, or a cooperative apartment which may also be called a “coop” or a mobile home, houseboat or even a house trailer. Each “home” must contain a sleeping space, a toilet and cooking facilities. So while an RV can be a home, a “toy hauler” would not be a home because it lacks a toilet and more."
      },
      {
        "type": "h2",
        "text": "What is deductible"
      },
      {
        "type": "p",
        "text": "The IRS says the costs that are tax deductible include state and local real estate taxes on your home subject to a $10,000 limit, any home mortgage interest you pay that fall within the limits, and mortgage insurance premium payments. You should talk to a tax professional to be sure you know how much you can deduct on your taxes."
      },
      {
        "type": "h2",
        "text": "Your expenses that are not deductible"
      },
      {
        "type": "p",
        "text": "Unfortunately there are a lot of expenses connected with home ownership that are not tax deductible. Here’s a list of non-deductible expenses:"
      },
      {
        "type": "ul",
        "items": [
          "Insurance, other than mortgage insurance, including fire and comprehensive coverage, and title insurance",
          "The amount you paid that was applied to reduce the principal of the mortgage",
          "Depreciation",
          "The cost of utilities, such as gas, electricity, or water",
          "Most settlement or closing costs when you buy",
          "Forfeited deposits, down payments, or earnest money",
          "Internet or Wi-Fi system or service",
          "Homeowners’ association fees, condominium association fees, or common charges",
          "Home repairs"
        ]
      },
      {
        "type": "p",
        "text": "After looking over that list you can start to understand why so many people decide to only rent. And you can also understand why many buyers steer clear of homes that are part of a home owners’ association where you might have to pay for facilities they’d never use. And, you can also understand why fixer-uppers are shunned by many buyers."
      },
      {
        "type": "h2",
        "text": "Can you handle the commitment?"
      },
      {
        "type": "p",
        "text": "It’s not a joke that buying a house is the biggest purchase most families will ever make, so be sure you can handle the commitment. Have a budget that includes maintenance and repairs and be aware of the cost of utilities."
      },
      {
        "type": "h2",
        "text": "The lesson carries over to your taxes"
      },
      {
        "type": "p",
        "text": "These lessons about money and budget management also carry over to your taxes. You need to put aside money to pay your taxes each year. But if you have trouble with your tax debt there are some options including the IRS Fresh Start Initiative and the IRS Offer in Compromise Program."
      },
      {
        "type": "p",
        "text": "While we can’t help you with your house budget we can help you with your tax debt. Start by calling us for a free telephone consultation with one of our tax resolution experts. In 15 minutes or less, and at no charge, we’ll tell you if you can qualify for the IRS Fresh Start Initiative or the IRS Offer in Compromise Program."
      }
    ],
    "legacyId": 9,
    "cover": {
      "big": "$10,000",
      "caption": "cap on state and local tax deductions"
    }
  },
  {
    "slug": "tax-issues-when-you-sell-real-estate",
    "title": "Tax issues when you sell your real estate",
    "date": "2022-09-04",
    "readingTime": 4,
    "category": "Deductions & income",
    "author": "Alan Mendelson",
    "excerpt": "This is a rough time of year to be selling your home or other real estate. Not only are we facing a possible recession, but the real estate market is facing higher mortgage rates, hesitant buyers, and by the latest count about 20% of home sellers are lowering their asking prices.",
    "lead": "This is a rough time of year to be selling your home or other real estate. Not only are we facing a possible recession, but the real estate market is facing higher mortgage rates, hesitant buyers, and by the latest count about 20% of home sellers are lowering their asking prices.",
    "body": [
      {
        "type": "p",
        "text": "There are also tax questions and tax issues to face when you sell. And buyers should be aware of these issues as well because someday they might be selling."
      },
      {
        "type": "h2",
        "text": "The big tax issues"
      },
      {
        "type": "p",
        "text": "How long you live in your home can impact your taxes when you sell it. If you live in the home long enough, some or all of your profit can be tax free."
      },
      {
        "type": "p",
        "text": "It’s important that you discuss your real estate activities with a tax professional. Some Realtors take special courses on tax laws but many Realtors do not."
      },
      {
        "type": "p",
        "text": "Here are some basics you should keep in mind:"
      },
      {
        "type": "h2",
        "text": "Dealing with gains when you sell"
      },
      {
        "type": "p",
        "text": "Taxpayers who sell their main home and have a gain (profit) from the sale may be able to exclude up to $250,000 of that gain from their income. Taxpayers who file a joint return with their spouse may be able to exclude up to $500,000. Homeowners excluding all the gain do not need to report the sale on their tax return unless a Form 1099-S was issued."
      },
      {
        "type": "p",
        "text": "To claim the exclusion, the taxpayer must meet ownership and use tests. During a five-year period ending on the date of the sale, the homeowner must have owned the home and lived in it as their main home for at least two years. So, if you lived in the home for at least two of the previous five years you could be pocketing a big windfall that you don’t have to pay taxes on."
      },
      {
        "type": "h2",
        "text": "What if you lost money when you sell?"
      },
      {
        "type": "p",
        "text": "Unfortunately the real estate market is turning now. While it is still possible that most sellers will be selling at a profit at least in the next few months, if the recession drags on home prices could drop to the point that some sellers might be taking a loss."
      },
      {
        "type": "p",
        "text": "And this is really unfortunate: taxpayers who experience a loss when their main home sells will find that this loss is not deductible. Unlike stocks or gold your main home is not considered an investment. So if you sell it at a loss, you have to eat the loss. Keep this in mind when you’re told that your home is the biggest investment you’ll make in your life. As far as the tax law goes, your main home isn’t an investment. And as far as the IRS is concerned, you might have to pay taxes when you sell it for a profit, but you can’t deduct any loss if you are forced to sell it at a loss."
      },
      {
        "type": "h2",
        "text": "Multiple homes and your taxes"
      },
      {
        "type": "p",
        "text": "If you own more than one home then the home that does not qualify as your main home is considered to be an investment property. You can only exclude the gain on the sale of the main home. You must pay taxes on the gain from selling any other home."
      },
      {
        "type": "p",
        "text": "So, simply put, any secondary home you have is an investment property and the profit is taxable starting with the first dollar of profit when you sell it."
      },
      {
        "type": "p",
        "text": "Again, here’s where you need to discuss your tax situation with a tax professional. Whether you can deduct the loss on a second home may depend on your other investments and if it was rented out for income. Those conditions may impact your tax situation."
      },
      {
        "type": "p",
        "text": "Remember, check with a tax professional."
      },
      {
        "type": "h2",
        "text": "Selling your home to cover your tax debt"
      },
      {
        "type": "p",
        "text": "In a bad tax scenario you might be thinking about selling your home or selling an investment property in order to pay off your tax debt. Before you do that, talk to a trusted tax professional. Our tax professionals can discuss with you alternatives including the IRS Fresh Start Initiative and the IRS Offer in Compromise Program to pay off your tax debt or to reduce your tax debt."
      },
      {
        "type": "p",
        "text": "Keep in mind that the IRS Fresh Start Initiative is not open to everyone, but in just a few minutes during a free consultation, you can find out from our tax professionals if you might qualify for the IRS Fresh Start Initiative and if you are eligible for an Offer in Compromise Program."
      },
      {
        "type": "p",
        "text": "If you are not eligible for the IRS Fresh Start Initiative and the IRS Offer in Compromise Program, there are other ways you might be able to pay down your tax debt in a way that will ease some of the burden. There are payment plans available, for example."
      },
      {
        "type": "p",
        "text": "Call us for a free consultation and it really is a free consultation. Our tax experts will tell you what the IRS Fresh Start Initiative might be able to do for you, and in a few minutes you’ll find out if you’re eligible for the Fresh Start Initiative or if another payment program will help you."
      },
      {
        "type": "p",
        "text": "In the meantime, best of luck to those of you who are now active in the real estate market. While Labor Day Weekend marks the end of the traditional peak season for real estate buying and selling, there is still an opportunity for buyers and sellers to make a deal."
      }
    ],
    "legacyId": 10,
    "cover": {
      "big": "$250,000",
      "caption": "of home-sale gain you may exclude — $500,000 joint"
    }
  },
  {
    "slug": "irs-fresh-start-program",
    "title": "The IRS Fresh Start program can wipe out your tax debt",
    "date": "2022-06-22",
    "readingTime": 2,
    "category": "Resolving tax debt",
    "author": "Alan Mendelson",
    "excerpt": "You might be reading this because you’ve heard that the IRS can wipe out some or perhaps all of your tax debt. It’s true.",
    "lead": "You might be reading this because you’ve heard that the IRS can wipe out some or perhaps all of your tax debt. It’s true.",
    "body": [
      {
        "type": "p",
        "text": "It can happen under the Fresh Start Program, also known as the Fresh Start Initiative. We are here to help you find out if you can qualify for this Fresh Start Program or other programs sometimes referred to as the Offer in Compromise."
      },
      {
        "type": "h2",
        "text": "It can take as little as 15 minutes"
      },
      {
        "type": "p",
        "text": "It can take as little as 15 minutes to find out if you can qualify for a Fresh Start Program. We’ll be honest with you. Not everyone qualifies, and the IRS judges each taxpayer’s application independently — on a case-by-case basis. But we have years of experience and we can tell you if we think you will qualify for a Fresh Start or for other assistance to help you deal with your tax debt and other IRS issues."
      },
      {
        "type": "p",
        "text": "When taxpayers request their Free Tax History Report Survey, they are able to see if they qualify for the IRS Fresh Start Program and begin their journey toward tax resolution in minutes."
      },
      {
        "type": "h2",
        "text": "What the Fresh Start program can do"
      },
      {
        "type": "p",
        "text": "The Fresh Start Program can offer natural relief to taxpayers who owe thousands of dollars in back taxes. If you don’t owe a lot of money, we can tell you about other tax relief options that are easier to qualify for and can help you resolve your tax issues faster. But if you do owe thousands of dollars, you should know that in some cases, the IRS has wiped out all back taxes owed — that’s 100% of pending tax bills."
      },
      {
        "type": "p",
        "text": "There are a lot of tax relief companies that will tell you this, but you must be careful. In some cases, it’s nothing more than “bait and switch” advertising with unscrupulous tax relief companies trying to sell you other, more expensive services. When you speak with us, you know that our reputation is based on years of honestly representing our client taxpayers."
      }
    ],
    "legacyId": 2,
    "cover": {
      "big": "15 min",
      "caption": "to find out whether you might qualify"
    }
  }
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export const fmtPostDate = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const relatedPosts = (post: Post, n = 3) =>
  [...posts.filter((p) => p.slug !== post.slug && p.category === post.category), ...posts.filter((p) => p.slug !== post.slug && p.category !== post.category)].slice(0, n);
