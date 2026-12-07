import mitt from "mitt";

type Events = {
  REFRESH: string;
};

export const bus = mitt<Events>();
