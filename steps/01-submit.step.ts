import { ApiRouteConfig, Handlers } from "motia";

// step -1
// accept channel name and email to start the workflow
export const config: ApiRouteConfig = {
  name: "SubmitChannel",
  type: "api",
  path: "/submit",
  method: "POST",
  emits: ["yt.submit"],
};

interface SubmitRequest {
  channel: string;
  email: string;
}

export const handler = async (req: any, { emit, logger, state }: any) => {
  try {
    logger.info("Recieved submission request", { body: req.body });
    const { channel, email } = req.body as SubmitRequest;
    if (!channel || !email) {
      return {
        status: 400,
        body: {
          error: "Missing the required fields:channel and email",
        },
      };
    }
    // validate email
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      return {
        status: 400,
        body: {
          error: "Invalid email format",
        },
      };
    }

    const jobId = `job_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 9)}`;

    await state.set(`job:${jobId}`, {
      jobId,
      channel,
      email,
      status: "queued",
      createdAt: new Date().toISOString(),
    });
    logger.info("Job Created", { jobId, channel, email });
    await emit({
      topic: "yt.submit",
      data: {
        jobId,
        channel,
        email,
      },
    });
    return {
      status: 202,
      body: {
        succcess: true,
        jobId,
        message:
          "Your request has been queued. Your will recieved an email soon with imporved suggestion for your youtube videos",
      },
    };
  } catch (error: any) {
    logger.error("Error in submission handler", { error: error.message });
    return {
      status: 500,
      body: {
        error: "Internal server error",
      },
    };
  }
};
