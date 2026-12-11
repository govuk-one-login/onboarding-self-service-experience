import {After, AfterAll, Before, BeforeAll, setWorldConstructor, setDefaultTimeout, World} from "@cucumber/cucumber";
import type {IWorldOptions} from "@cucumber/cucumber";
import puppeteer, {Browser, Page} from "puppeteer";
import {enterTextIntoTextInput, clickSubmitButton, getLink, clickElement} from "./steps/shared-functions.js";
import Chance from "chance";
import fse from "fs-extra";

const chance = new Chance.Chance();

export const timeout = 30000;
setDefaultTimeout(timeout);

let browser: Browser, counter: number;
const uuid = chance.guid();

const username = `testuser.${uuid}@digital.cabinet-office.gov.uk`;
const servicename = `testservice_${uuid}`;
const password = `valid_${chance.string({length: 20})}`;
const email_otp_code = "123456";
const mobile_number = "07700900000";
const sms_otp_code = "789012";

export class TestContext extends World {
    private browserPage: Page | undefined;
    host!: string;

    // Track the current state of the user credentials.
    private _username: string = username;
    private _password: string = password;
    private _mobile: string = mobile_number;
    private _otp_code: string = sms_otp_code;
    private _email_code: string = email_otp_code;
    private _servicename: string = servicename;

    constructor(options: IWorldOptions) {
        super(options);
    }

    async goToPath(path: string) {
        await this.page?.goto(new URL(path, this.host).toString());
    }

    get page(): Page {
        if (!this.browserPage) {
            throw new Error("Browser page is not present");
        }

        return this.browserPage;
    }

    set page(page: Page) {
        this.browserPage = page;
    }

    get username(): string {
        return this._username;
    }

    set username(username: string) {
        this._username = username;
    }

    get password(): string {
        return this._password;
    }

    set password(password: string) {
        this._password = password;
    }

    get mobile(): string {
        return this._mobile;
    }

    set mobile(mobile: string) {
        this._mobile = mobile;
    }

    get otp_code(): string {
        return this._otp_code;
    }

    set otp_code(otp_code: string) {
        this._otp_code = otp_code;
    }

    get email_code(): string {
        return this._email_code;
    }

    set email_code(code: string) {
        this._email_code = code;
    }

    get servicename(): string {
        return this._servicename;
    }

    set servicename(servicename: string) {
        this._servicename = servicename;
    }
}

BeforeAll({timeout: 90 * 1000}, async function () {
    const startTime = Date.now() / 1000;
    counter = 0;
    const screenshotsDir = "reports/screenshots";
    if (fse.pathExistsSync(screenshotsDir)) {
        console.log("Clear screenshots directory ...");
        fse.removeSync(screenshotsDir);
        // recreate directory
        fse.ensureDirSync(screenshotsDir);
    } else {
        fse.ensureDirSync(screenshotsDir);
    }

    const host = process.env.HOST ?? "http://localhost:3000";
    console.log(`Running tests against ${host}`);
    browser = await puppeteer.launch({
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox", // Companion flag for --no-sandbox
            "--disable-dev-shm-usage", // Use /tmp instead of /dev/shm due to limited /dev/shm in docker environment
            "--disable-gpu" // Disables hardware acceleration since Docker has no GPU
        ]
    });
    console.log(`Puppeteer launched. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    const page = await browser.newPage();
    console.log(`Browser initialised. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await page.goto(`${host}/register`);
    console.log(`Navigated to /register. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, username, "emailAddress");
    await clickSubmitButton(page);
    console.log(`Navigated to email OTP page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, email_otp_code, "securityCode");
    await clickSubmitButton(page);
    console.log(`Navigated to password page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, password, "password");
    await clickSubmitButton(page);
    console.log(`Navigated to mobile number page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, mobile_number, "mobileNumber");
    await clickSubmitButton(page);
    console.log(`Navigated to SMS OTP page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, sms_otp_code, "securityCode");
    await clickSubmitButton(page);
    console.log(`Navigated to view services page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await clickElement(page, await getLink(page, "Add a new service"));
    console.log(`Navigated to add service name page. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);

    await enterTextIntoTextInput(page, servicename, "serviceName");
    await clickSubmitButton(page, 60000);

    if ((await page.title()) === "Client details - GOV.UK One Login") {
        console.log(`Test setup completed. Elapsed time: ${Math.floor(Date.now() / 1000 - startTime)}s`);
    } else {
        throw new Error("Test setup incomplete.");
    }
});

Before(async function (this: TestContext) {
    this.host = process.env.HOST ?? "http://localhost:3000";
    this.page = await browser.newPage();
});

After(async function (this: TestContext, scenario) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const result = scenario.result.status;
    const name = scenario.pickle.name.replace(/ /g, "-");
    if (result === "FAILED") {
        counter++;
        const screenshotsDir = "reports/screenshots";
        const stream = await this.page.screenshot({
            path: `${screenshotsDir}/${counter}-${result}-[${name}].jpeg`,
            fullPage: true
        });
        return this.attach(Buffer.from(stream), "image/jpeg");
    }
    await this.page.close();
});

AfterAll(async function () {
    if (!process.env.SHOW_BROWSER) {
        await browser.close();
    }
});

setWorldConstructor(TestContext);
